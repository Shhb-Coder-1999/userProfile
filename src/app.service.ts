import { Injectable } from '@nestjs/common';
import axios from 'axios';
import { exec } from 'child_process';
import fs from 'fs/promises';
import * as redis from 'redis';
import { Interval } from '@nestjs/schedule';
@Injectable()
export class AppService {
  private client = redis.createClient();
  private readonly afterFunctionMap = {
    if: 'if(value)',
    email: '',
  };
  private readonly functionMap = {
    if: (operator, operand1, operand2) =>
      `value = IF(${operator},${operand1},${operand2});`,
    email: (to, from, text) => `SENDEMAIL(${to},${from},${text});`,
  };
  private readonly validOperand = {
    number: (value) => `${parseFloat(value)}`,
    ma: (options, timeFrame, period, candle) =>
      `MA(${options},${timeFrame},${period},${candle})`,
    cci: (options, timeFrame, period, candle) =>
      `CCI(${options},${timeFrame},${period},${candle})`,
  };
  async setUp(userId, algorithmId, algorithm) {
    const code = this.createCode(algorithm);
    const redisKey = userId + '_' + algorithmId;
    const createdPath = redisKey + '_' + Date.now() + '.js';
    await fs.writeFile(createdPath, code);
    const client = this.client;
    await client.select(2);
    await client.set(redisKey, createdPath);
    return 'ok';
  }

  private addHeaders() {
    return 'import {MA,CCI,IF} from "./lib/globalFunctions";\nconsole.log(process.id);\n';
  }

  private createCode(algorithm) {
    let code = '';
    code = this.addHeaders();
    for (const op of algorithm) {
      code += this.functionMap[op.op](
        op.operator,
        this.validOperand[op.operand1],
        this.validOperand[op.operand2],
      );
      code += ';\n';
      code += this.afterFunctionMap[op.op];
    }
    return code;
  }
  async run(userId, algorithmId, chartId, period) {
    await this.client.select(2);
    const redisKey = userId + '_' + algorithmId;
    const codePath = await this.client.get(redisKey);
    await this.client.select(3);
    await this.client.lPush(period, chartId + '_' + codePath);
    return 'ok';
  }
  async remove(userId, algorithmId, chartId, period) {
    await this.client.select(2);
    const redisKey = userId + '_' + algorithmId;
    const codePath = await this.client.get(redisKey);

    await this.client.select(3);
    const redisValue = chartId + '_' + codePath;
    await this.client.lRem(period, 1, redisValue);
    return 'ok';
  }

  private readonly typeMap = {
    '1': '1hour',
    '4': '4hour',
    '24': '1day',
    '168': '1week',
  };
  async kuCoinIGetData(symbol: string, type: any, startAt?: number) {
    try {
      let param = `/api/v1/market/candles/?symbol=${symbol}&type=${type}`;
      if (startAt) param += `&startAt=${startAt}`;
      const response: any = await axios.get(`https://api.kucoin.com` + param);
      return response;
    } catch (error) {
      throw error;
    }
  }
  // private readonly listOfValidPeriods = ['1','4','24','168'];
  @Interval(3600 * 1000)
  private async jobTF1() {
    this.jobToGetData('1');
  }

  @Interval(4 * 3600 * 1000)
  private async jobTF4() {
    this.jobToGetData('4');
  }
  @Interval(24 * 3600 * 1000)
  private async jobTF24() {
    this.jobToGetData('24');
  }

  @Interval(168 * 3600 * 1000)
  private async jobTF168() {
    this.jobToGetData('168');
  }

  private async jobToGetData(period) {
    const timeFrameScale = {
      '1': 360000,
      '4': 4 * 360000,
      '24': 24 * 360000,
      '168': 168 * 360000,
    };
    await this.client.select(3);
    const symbols = await this.client.get(period);

    for (const algorithmPath of symbols) {
      const args = algorithmPath.split('_');
      const symbol = args[0];
      const _25ThCandleTimestamp = new Date(
        -1 * 25 * timeFrameScale[period],
      ).getTime();
      const kLines = await this.kuCoinIGetData(
        symbol,
        this.typeMap[period],
        _25ThCandleTimestamp,
      );
      const key = symbol + '_' + period;
      await this.client.del(key);
      await this.client.lPush(key, kLines);
    }
    for (const algorithmPath of symbols) {
      this.exec(algorithmPath, {});
    }
  }

  private exec(createdPath, env) {
    let processId;
    env.gmailServiceUser = 'robottrader767@gmail.com';
    env.gmailServicePass = 'vjwjebeszfjupvlb';
    env.gmailServiceFrom = 'robottrader767@gmail.com';
    env.dbNumber = 4;
    return new Promise((resolve, reject) => {
      exec(`node ${createdPath}`, { env }, (err, stdOut) => {
        if (err) reject(err);
        processId = stdOut;
        resolve(processId);
      });
    });
  }
}
type=1min&symbol=BTC-USDT&startAt=1566703297&endAt=1566789757
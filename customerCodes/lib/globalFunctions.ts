import redis from 'redis';
import { nodemailer } from 'nodemailer';
import axios from 'axios';

const client = redis.createClient();
client.select(parseInt(process.env.dbNumber));
export let value;
export function IF(operator, operand1, operand2) {
  const validOperators = {
    '>': operand1 > operand2,
    '<': operand1 < operand2,
    '=': operand1 == operand2,
    '>=': operand1 <= operand2,
    '<=': operand1 >= operand2,
    '!=': operand1 != operand2,
  };
  return validOperators[operator];
}
async function kuCoinIGetData(symbol: string, type: any, startAt?: number) {
  try {
    let param = `/api/v1/market/candles/?symbol=${symbol}&type=${type}`;
    if (startAt) param += `&startAt=${startAt}`;

    const response: any = await axios.get(`https://www.kucoin.com` + param);

    return response;
  } catch (error) {
    throw error;
  }
}
export async function getData(chart, timeFrame, to, from?) {
  const timeFrameScale = {
    '1': 360000,
    '4': 4 * 360000,
    '24': 24 * 360000,
    '168': 168 * 360000,
  };
  let kLines;
  if (to > 25 || from > 25) {
    const fromTimestamp = from * timeFrameScale[timeFrame];
    const startAt = new Date(-1 * fromTimestamp).getMilliseconds();
    kLines =  await kuCoinIGetData(chart, timeFrame, startAt);
  }
  const key = chart + '_' + timeFrame; // get data and request with expiration;
  kLines = await client.LRANGE(key, to, from || to);
  return kLines;
}

export async function MA(options, timeFrame, period, candle) {
  const prices = await getData(options.chartId, timeFrame, candle, -1 * period);
  let sum = 0;
  for (let i = 0; i < period; i++) {
    sum += prices[i].close;
  }
  return sum / period;
}

export async function CCI(options, timeFrame, period, candle) {
  const prices = await getData(options.chartId, candle, -1 * candle);

  const typicalPrices = [];
  for (let i = 0; i < period; i++) {
    const typicalPrice = (prices[i].high + prices[i].low + prices[i].close) / 3;
    typicalPrices.push(typicalPrice);
  }
  const ma = await MA.call(
    {
      getData(chartId, timeFrame, to, from) {
        const prices = [];
        for (const price of typicalPrices) {
          const stdPricesObj = {
            close: price,
          };
          prices.push(stdPricesObj);
        }
        return prices;
      },
    },
    options,
    timeFrame,
    period,
    candle,
  );
  const meanDeviation =
    typicalPrices.reduce((acc, tp) => acc + Math.abs(tp - ma), 0) / period;
  const cci = (typicalPrices[0] - ma) / (0.015 * meanDeviation);
  return cci;
}

export async function SENDMAIL(
  to: string,
  subject: string,
  text: string,
): Promise<void> {
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.gmailServiceUser,
      pass: process.env.gmailServicePass,
    },
  });

  const mailOptions = {
    from: process.env.gmailServiceFrom,
    to,
    subject,
    text,
  };

  await transporter.sendMail(mailOptions);
}

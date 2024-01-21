import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

@Injectable()
export class ProcessorService {
  private stopUrl: string;
  private runUrl: string;
  baseUrl: any;
  token: any;
  createUrl: string;
  constructor(private configService: ConfigService) {
    this.baseUrl = this.configService.getOrThrow('processService.url');
    this.token = this.configService.getOrThrow('processService.token');

    const lastIdexOfBaseUrl = this.baseUrl.length - 1;
    if (this.baseUrl[lastIdexOfBaseUrl] !== '/') {
      this.runUrl = this.baseUrl + '/';
      this.stopUrl = this.baseUrl + '/';
      this.createUrl = this.baseUrl + '/';
    }
  }
  private algorithmAdapter(algorithmBody) {
    const adaptedAlgorithm = [];
    const edges = algorithmBody.edges;
    const nodes = algorithmBody.nodes;
    let [selectedEdge, edgeIndexes] = this.findByCustomKey(
      'source',
      'start',
      edges,
    );
    let nodeIndexes = {};
    let node;

    while (selectedEdge.target != 'end') {
      [node, nodeIndexes] = this.findByCustomKey(
        'id',
        selectedEdge.target,
        nodes,
        nodeIndexes,
      );
      adaptedAlgorithm.push(this.adaptNode(node));
      [selectedEdge, edgeIndexes] = this.findByCustomKey(
        'source',
        selectedEdge.target,
        edges,
        edgeIndexes,
      );
    }
    return adaptedAlgorithm;
  }
  private readonly mapServerNode = {
    CCI(operationDetails) {
      return {
        type: 'cci',
        params: {
          period: operationDetails.value,
          candle: operationDetails.candle,
        },
      };
    },
    MA(operationDetails) {
      return {
        type: 'ma',
        params: {
          period: operationDetails.value,
          candle: operationDetails.candle,
        },
      };
    },
    NUMBER(operationDetails) {
      return {
        type: 'number',
        params: {
          value: operationDetails.value,
        },
      };
    },
  };
  private adaptNode(node) {
    const newNode = {
      op: 'if',
      operand1: this.mapServerNode[
        node?.data?.firstOperand?.name.toUpperCase()
      ](node?.data?.firstOperand),
      operand2: this.mapServerNode[
        node?.data?.secondOperand?.name.toUpperCase()
      ](node?.data?.secondOperand),
      operator: node?.data?.operator,
    };
    return newNode;
  }
  private findByCustomKey(key, value, listObject, indexes = {}) {
    const indexPos = indexes[value];
    if (indexPos) return [listObject[indexPos], indexes];
    for (const [position, item] of listObject.entries()) {
      if (item[key] == value) {
        indexes[value] = position;
        return [item, indexes];
      }
      indexes[value] = position;
    }
    throw new BadRequestException();
  }
  async create(userId, algorithmId, algorithmBody) {
    const algorithm = this.algorithmAdapter(algorithmBody);
    algorithm.push({
      op: 'email',
      to: userId,
      sub: 'alert',
      text: 'dar in lahze algorithm shoma bargharar hast',
    });
    return await axios.post(this.createUrl, {
      userId,
      algorithmId,
      algorithm,
    });
  }
  async run(userId, algorithmId, chartId, period) {
    const periodMap = {
      hour: '1',
      day: '24',
      week: '168',
    };
    return await axios.patch(
      this.runUrl,
      {
        userId,
        algorithmId,
        chartId,
        period: periodMap[period] || '168',
      },
      {
        headers: {
          token: this.token,
        },
      },
    );
  }

  async stop(userId, algorithmId, chartId, period) {
    const periodMap = {
      hour: '1',
      day: '24',
      week: '168',
    };
    return await axios.delete(this.stopUrl, {
      data: {
        userId,
        algorithmId,
        chartId,
        period: periodMap[period] || '168',
      },
    });
  }
}

import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

@Injectable()
export class ProcessorService {
  private stopUrl: string;
  private runUrl: string;
  baseUrl: any;
  token: any;
  constructor(private configService: ConfigService) {
    this.baseUrl = this.configService.getOrThrow('processService.url');
    this.token = this.configService.getOrThrow('processService.token');

    const lastIdexOfBaseUrl = this.baseUrl.length - 1;
    if (this.baseUrl[lastIdexOfBaseUrl] !== '/') {
      this.runUrl = '/';
      this.stopUrl = '/';
    }
    this.runUrl += 'run/';
    this.stopUrl += 'stop/';
  }
  async run(algorithmBody: any): Promise<{ processId: string }> {
    return await axios.post(this.runUrl, algorithmBody, {
      headers: {
        token: this.token,
      },
    });
  }

  async stop(processId: string) {
    return await axios.get(this.stopUrl + '/' + processId, {
      headers: {
        token: this.token,
      },
    });
  }
}

import { Body, Controller, Delete, Get, Post, UseGuards } from '@nestjs/common';
import { AppService } from './app.service';

// @UseGuards(IsMyTwin)
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Post()
  run(@Body() params) {
    params.chartId;
    params.algorithmId;
    params.algorithm;
    params.userId;
  }

  @Delete()
  killProcess(@Body() params) {
    params.chartId;
    params.algorithmId;
    params.userId;
  }
}

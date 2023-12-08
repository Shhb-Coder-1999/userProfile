import { Body, Controller, Get, Param, Patch, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { MustedIn } from '../auth/auth.mustedIn.guard';

@Controller('users')
@UseGuards(MustedIn)
export class UsersController {
  constructor(private userService: UsersService) {}

  @Patch(':userId/charts/:chartId')
  attachSetupToChart(
    @Param() params: Record<string, any>,
    @Body() chartProperty,
  ) {
    const userId = params.userId;
    const chartId = params.chartId;
    return this.userService.attachChartsInformation(
      userId,
      chartId,
      chartProperty,
    );
  }

  @Get(':userId/charts/:chartId')
  chartInformation(@Param() params: Record<string, any>) {
    const userId = params.userId;
    const chartId = params.chartId;
    return this.userService.getChartsInformation(userId, chartId);
  }

  @Get(':userId/algorithms/:algorithmId')
  algorithmFlowChart(@Param() params: string[]) {
    const userId = params[0];
    const algorithmsId = params[1];
    return this.userService.getUsersAlgorithms(algorithmsId);
  }
}

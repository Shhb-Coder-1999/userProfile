import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { MustedIn } from '../auth/auth.mustedIn.guard';
import { OwnerGuard } from 'src/auth/auth.owner.guard';
import { AlgorithmService } from 'src/algorithm/algorithm.service';
import { Algorithm } from 'src/algorithm/algorithm.schema';
import { IsAdmin } from 'src/auth/auth.isAdmin.guard';

@Controller('users')
@UseGuards(MustedIn)
export class UsersController {
  constructor(
    private userService: UsersService,
    private algorithmService: AlgorithmService,
  ) {}

  @Patch(':userId/charts/:chartId/indicator')
  @UseGuards(OwnerGuard)
  attachIndicatorToChart(
    @Param() params: Record<string, any>,
    @Body() chartProperty,
  ) {
    const userId = params.userId;
    const chartId = params.chartId;
    return this.userService.attachChartsIndicator(
      userId,
      chartId,
      chartProperty,
    );
  }

  @Patch(':userId/charts/:chartId/algorithm')
  @UseGuards(OwnerGuard)
  attachAlgorithmToChart(
    @Param() params: Record<string, any>,
    @Body() chartProperty,
  ) {
    const userId = params.userId;
    const chartId = params.chartId;
    return this.userService.attachAlgorithmFlowChart(
      userId,
      chartId,
      chartProperty.name,
    );
  }

  @UseGuards(OwnerGuard)
  @Delete(':userId/charts/:chartId/algorithm')
  async detachAlgorithm(
    @Param() params: Record<string, any>,
    @Body() chartProperty,
  ) {
    const userId = params.userId;
    const chartId = params.chartId;
    const algorithmId: string = chartProperty.name;
    return this.userService.detachAlgorithm(userId, chartId, algorithmId);
  }

  @UseGuards(OwnerGuard)
  @Get(':userId/charts/:chartId')
  async chartInformation(@Param() params: Record<string, any>) {
    const userId = params.userId;
    const chartId = params.chartId;
    return await this.userService.getChartsInformation(userId, chartId);
  }

  @UseGuards(OwnerGuard)
  @Get(':userId/algorithms/:algorithmId')
  async algorithmFlowChart(@Param() params: Record<string, any>) {
    const userId = params.userId;
    const algorithmId = params.algorithmId;
    return await this.userService.getUserAlgorithm(userId, algorithmId);
  }

  @UseGuards(OwnerGuard)
  @Get(':userId/algorithms/')
  async getAlgorithmFlowChart(@Param() params: Record<string, any>) {
    const userId = params.userId;
    return await this.userService.getUsersAlgorithms(userId);
  }

  @UseGuards(OwnerGuard)
  @Put(':userId/algorithms/:algorithmId')
  async UpdateAlgorithmFlowChart(
    @Param() params: Record<string, any>,
    @Body() body: Algorithm,
  ) {
    const userId = params.userId;
    const algorithmId = params.algorithmId;
    const algorithm = body;
    return await this.userService.updateUsersAlgorithm(
      userId,
      algorithmId,
      algorithm,
    );
  }

  @UseGuards(OwnerGuard)
  @Post(':userId/algorithms/:algorithmId')
  async createAlgorithm(
    @Param() params: Record<string, any>,
    @Body() body: Record<string, any>,
  ) {
    const userId = params.userId;
    const algorithmId = params.algorithmId;
    const algorithm = body;
    return await this.userService.createUserAlgorithm(
      userId,
      algorithmId,
      algorithm,
    );
  }
  @UseGuards(OwnerGuard)
  @Delete(':userId/algorithms/:algorithmId')
  async removeAlgorithm(@Param() params: Record<string, any>) {
    const userId = params.userId;
    const algorithmId = params.algorithmId;
    return await this.userService.removeUsersAlgorithm(userId, algorithmId);
  }

  @UseGuards(IsAdmin, OwnerGuard)
  @Get('algorithms')
  async getAllAlgorithmsFlowChart() {
    return await this.algorithmService.getAll();
  }
  @UseGuards(IsAdmin, OwnerGuard)
  @Get('algorithms/running')
  async getAllRunningAlgorithmsFlowChart() {
    return await this.userService.getAllRunningAlgorithm();
  }

  @UseGuards(IsAdmin)
  @Delete('/charts/:chartId/algorithm')
  async detachUserAlgorithmByAdmin(
    @Param() params: Record<string, any>,
    @Body() chartProperty,
  ) {
    const chartId = params.chartId;
    const algorithmId = chartProperty.name;
    const userOwner = chartProperty.username;
    return this.userService.detachAlgorithm(userOwner, chartId, algorithmId);
  }

  @UseGuards(IsAdmin, OwnerGuard)
  @Get()
  async getAllUsers() {
    return await this.userService.getAll();
  }

  @UseGuards(IsAdmin, OwnerGuard)
  @Delete(':userId')
  async removeUser(@Param() params: Record<string, any>) {
    const userId = params.userId;
    this.userService.deleteUser(userId);
    return {
      status: 'success',
    };
  }
}

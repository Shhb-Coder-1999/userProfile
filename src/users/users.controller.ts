import { Body, Controller, Get, HttpCode, HttpStatus, Param, Patch, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { MustedIn } from '../auth/auth.mustedIn.guard';

@Controller('users')
@UseGuards(MustedIn)
export class UsersController {

    constructor(
        private userService : UsersService
    ){}

    @Patch(':userId/charts/:chartId')
    attachSetupToChart(@Param() params: string[], @Body() chartProperty){
        const userId = params[0];
        const chartId = params[1];
        return this.userService.attachChartsInformation(userId, chartId, chartProperty);
    }

    @Get(':userId/chartId/:chartId')
    chartInformation(@Param() params: string[]){
        const userId = params[0];
        const chartId = params[1]; 
        return this.userService.getChartsInformation(userId, chartId);
    }
    
    @Get(':userId/algorithms/:algorithmId')
    algorithmFlowChart(@Param() params: string[]){
        const userId = params[0];
        const algorithmsId = params[1];
        return this.userService.getUsersAlgorithms(algorithmsId);
    }

}

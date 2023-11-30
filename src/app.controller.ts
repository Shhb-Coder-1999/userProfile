import { Controller, Get, Post } from '@nestjs/common';
import { AppService } from './app.service';

@Controller('users')
export class AppController {
  constructor(private readonly appService: AppService) {}

<<<<<<< Updated upstream
  @Post('signup')
=======
  @Get()
>>>>>>> Stashed changes
  getHello(): { key: string } {
    return this.appService.getHello();
  }
}

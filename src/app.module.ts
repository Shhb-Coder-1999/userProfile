import { Module, OnModuleInit } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { AuthController } from './auth/auth.controller';
import { AuthModule } from './auth/auth.module';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule } from '@nestjs/config';
import { UsersController } from './users/users.controller';
import configuration from 'config/configuration';
import { AlgorithmModule } from './algorithm/algorithm.module';
import { ProcessorModule } from './Processor/processor.module';

@Module({
  imports: [
    UsersModule,
    AuthModule,
    AlgorithmModule,
    ProcessorModule,
    ConfigModule.forRoot({
      load: [configuration],
    }),
    MongooseModule.forRoot('mongodb://127.0.0.1:27017/CBFMS'),
  ],
  controllers: [AppController, AuthController, UsersController],
  providers: [AppService],
})
export class AppModule implements OnModuleInit {
  constructor(private readonly appService: AppService) {}

  async onModuleInit() {
    await this.appService.initAdmin();
  }
}

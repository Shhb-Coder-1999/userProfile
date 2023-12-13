import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { AuthController } from './auth/auth.controller';
import { AuthModule } from './auth/auth.module';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule } from '@nestjs/config';
import { UsersController } from './users/users.controller';
import { AlgorithmService } from './algorithm/algorithm.service';
import configuration from 'config/configuration';

@Module({
  imports: [
    UsersModule,
    AuthModule,
    ConfigModule.forRoot({
      load: [configuration],
    }),
    MongooseModule.forRoot('mongodb://127.0.0.1:27017/CBFMS'),
  ],
  controllers: [AppController, AuthController, UsersController],
  providers: [AppService, AlgorithmService],
})
export class AppModule {}

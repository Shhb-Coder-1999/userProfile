import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { AuthController } from './auth/auth.controller';
import { AuthModule } from './auth/auth.module';
import { MongooseModule } from '@nestjs/mongoose';
<<<<<<< Updated upstream
=======
import { ConfigModule } from '@nestjs/config';
import configuration from 'config/configuration';

>>>>>>> Stashed changes
@Module({
  imports: [
    UsersModule,
    AuthModule,
<<<<<<< Updated upstream
=======
    ConfigModule.forRoot({
      load: [configuration],
    }),
>>>>>>> Stashed changes
    MongooseModule.forRoot('mongodb://127.0.0.1:27017/CBFMS'),
  ],
  controllers: [AppController, AuthController],
  providers: [AppService],
})
export class AppModule {}

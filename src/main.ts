import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
<<<<<<< Updated upstream

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  await app.listen(3000);
=======
import { ConfigService } from '@nestjs/config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  await app.listen(
    configService.getOrThrow('http.port'),
    configService.getOrThrow('http.host'),
  );
>>>>>>> Stashed changes
}
bootstrap();

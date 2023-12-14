import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Algorithm, AlgorithmSchema } from './algorithm.schema';
import { AlgorithmService } from './algorithm.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Algorithm.name, schema: AlgorithmSchema },
    ]),
  ],
  providers: [AlgorithmService],
  exports: [AlgorithmService],
})
export class AlgorithmModule {}

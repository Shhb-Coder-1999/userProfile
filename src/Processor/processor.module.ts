import { Module } from '@nestjs/common';
import { ProcessorService } from './processor.service';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [ConfigModule.forRoot()],
  providers: [ProcessorService],
  exports: [ProcessorService],
})
export class ProcessorModule {}

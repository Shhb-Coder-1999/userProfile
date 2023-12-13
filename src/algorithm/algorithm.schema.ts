import { Prop, raw, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type AlgorithmDocument = HydratedDocument<Algorithm>;

@Schema()
export class Algorithm {
  @Prop({ required: true, unique: true })
  name: string;
  @Prop({ ref: 'users' })
  username: string;
  @Prop({ required: true, type: Object })
  body: Record<string, any>;
}

export const AlgorithmSchema = SchemaFactory.createForClass(Algorithm);

import { Prop, raw, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type UserDocument = HydratedDocument<User>;

@Schema()
export class User {
  @Prop({ required: true, unique: true })
  username: string;
  @Prop()
  password: string;
  @Prop({ required: false, type: Object })
  charts: Record<string, any>;
}

export const UserSchema = SchemaFactory.createForClass(User);

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, SchemaType } from 'mongoose';

export type UserDocument = HydratedDocument<User>;

@Schema()
export class User {
  @Prop({ required: true, unique: true, ref: 'Algorithms' })
  username: string;
  @Prop()
  password: string;
  @Prop({ required: false, type: Object })
  charts: Record<string, any>;
  @Prop({ required: false, type: Object })
  algorithms: Record<string, any>;
}

export const UserSchema = SchemaFactory.createForClass(User);

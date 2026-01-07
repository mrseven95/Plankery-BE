import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserDocument = User & Document;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ required: true })
  password: string;

  @Prop({ required: true })
  firstName: string;

  @Prop({ required: true })
  lastName: string;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ required: false, unique: true })
  trelloId: string;

  @Prop({ required: false })
  trelloUsername: string;

  @Prop({ required: false })
  trelloFullName: string;

  @Prop({ required: false })
  trelloAvatarUrl: string;

  @Prop({ required: false })
  trelloAccessToken: string;

  @Prop({ required: true, default: [] })
  trelloInitializedBoards: string[];
}

export const UserSchema = SchemaFactory.createForClass(User);

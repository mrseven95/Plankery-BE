import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ timestamps: true })
export class List {
  @Prop({ required: true })
  trelloListId: string;

  @Prop({ required: true })
  startDate: Date;

  @Prop({ required: true })
  dueDate: Date;

  @Prop({ required: true })
  boardId: string;
}

export const ListSchema = SchemaFactory.createForClass(List);

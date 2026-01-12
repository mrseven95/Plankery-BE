// implement card schema that will have trelloCardId, id, progress
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ timestamps: true })
export class Card {
  @Prop({ required: true })
  trelloCardId: string;

  @Prop({ required: true })
  boardId: string;

  @Prop({ default: 0 })
  sprint?: number;

  @Prop({ default: 0 })
  estimatedHours?: number;

  @Prop({ default: 0 })
  planProgress?: number;

  @Prop({ type: Date, default: null })
  planStartDate?: Date | null;

  @Prop({ type: Date, default: null })
  planDueDate?: Date | null;

  @Prop({ type: Date, default: null })
  actualStartDate?: Date | null;

  @Prop({ type: Date, default: null })
  actualDueDate?: Date | null;

  @Prop({ default: 0 })
  actualProgress?: number;
}

export const CardSchema = SchemaFactory.createForClass(Card);

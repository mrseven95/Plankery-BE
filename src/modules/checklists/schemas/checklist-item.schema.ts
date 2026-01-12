import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ timestamps: true })
export class ChecklistItem {
  @Prop({ required: true })
  idChecklist: string;

  @Prop({ required: true })
  boardId: string;

  @Prop({ required: true, unique: true })
  trelloChecklistItemId: string;

  @Prop({ default: 0 })
  planProgress?: number;

  @Prop({ type: Date, default: null })
  planStartDate?: Date | null;

  @Prop({ type: Date, default: null })
  planDueDate?: Date | null;

  @Prop({ default: 0 })
  estimateHours?: number;

  @Prop({ default: 0 })
  actualProgress?: number;

  @Prop({ type: Date, default: null })
  actualStartDate?: Date | null;

  @Prop({ type: Date, default: null })
  actualDueDate?: Date | null;
}

export const ChecklistItemSchema = SchemaFactory.createForClass(ChecklistItem);

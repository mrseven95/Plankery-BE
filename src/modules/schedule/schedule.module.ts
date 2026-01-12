import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Card, CardSchema } from '../card/schemas/card.schema';
import { ChecklistItem, ChecklistItemSchema } from '../checklists/schemas/checklist-item.schema';
import { ScheduleController } from './schedule.controller';
import { ScheduleService } from './schedule.service';
import { TrelloModule } from '../trello/trello.module';
import { ChecklistsModule } from '../checklists/checklists.module';

@Module({
  imports: [
    TrelloModule,
    ChecklistsModule,
    MongooseModule.forFeature([
      { name: Card.name, schema: CardSchema },
      { name: ChecklistItem.name, schema: ChecklistItemSchema },
    ]),
  ],

  controllers: [ScheduleController],
  providers: [ScheduleService],
})
export class ScheduleModule {}

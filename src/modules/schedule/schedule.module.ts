import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Card, CardSchema } from '../card/schemas/card.schema';
import { ScheduleController } from './schedule.controller';
import { ScheduleService } from './schedule.service';
import { TrelloModule } from '../trello/trello.module';

@Module({
  imports: [TrelloModule, MongooseModule.forFeature([{ name: Card.name, schema: CardSchema }])],
  controllers: [ScheduleController],
  providers: [ScheduleService],
})
export class ScheduleModule {}

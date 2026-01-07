import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { CardController } from './card.controller';
import { CardService } from './card.service';
import { MongooseModule } from '@nestjs/mongoose';
import { Card, CardSchema } from './schemas/card.schema';
import { TrelloModule } from '../trello/trello.module';

@Module({
  imports: [HttpModule, MongooseModule.forFeature([{ name: Card.name, schema: CardSchema }]), TrelloModule],
  controllers: [CardController],
  providers: [CardService],
  exports: [CardService],
})
export class CardModule {}

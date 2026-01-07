// implement card service

import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Card } from './schemas/card.schema';
import { TrelloService } from '../trello/trello.service';
import { ICardWithTrelloData } from './interfaces/card-with-trello-data';

@Injectable()
export class CardService {
  constructor(
    @InjectModel(Card.name) private readonly cardModel: Model<Card>,
    private readonly trelloService: TrelloService,
  ) {}

  async getCardByTrelloCardId(trelloCardId: string): Promise<Card | null> {
    return this.cardModel.findOne({ trelloCardId });
  }

  async updateCardByTrelloCardId(trelloCardId: string, card: Partial<Card>): Promise<Card | null> {
    return this.cardModel.findOneAndUpdate({ trelloCardId }, card, { new: true });
  }

  async updateCardProgress(trelloCardId: string, progress: number): Promise<Card | null> {
    return this.cardModel.findOneAndUpdate({ trelloCardId }, { progress }, { new: true });
  }

  async createCard({
    trelloCardId,
    progress,
    boardId,
  }: {
    progress: number;
    trelloCardId: string;
    boardId: string;
  }): Promise<Card> {
    const card = await this.cardModel.findOne({ trelloCardId });
    if (card) {
      return card;
    }
    const newCard = await this.cardModel.create({ trelloCardId, progress, boardId });
    return newCard;
  }

  async getCardsByBoardId(boardId: string): Promise<Card[]> {
    return this.cardModel.find({ boardId });
  }

  async getCardsWithTrelloData(boardId: string, trelloAccessToken: string): Promise<ICardWithTrelloData[]> {
    const trelloCards = await this.trelloService.getCards(boardId, trelloAccessToken);
    const cards = await this.cardModel.find({ boardId });
    const cardsWithTrelloData = trelloCards.map(trelloCardData => {
      const cardObj = cards.find(c => c.trelloCardId === trelloCardData.id)!;
      return {
        ...cardObj,
        trelloData: trelloCardData,
      } as unknown as ICardWithTrelloData;
    });

    return cardsWithTrelloData;
  }
}

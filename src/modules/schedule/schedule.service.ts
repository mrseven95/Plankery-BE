import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Card } from '../card/schemas/card.schema';
import { TrelloService } from '../trello/trello.service';
import {
  IBoardSchedule,
  ICardWithMembers,
  ICheckItemWithMetadata,
  IChecklistWithMetadata,
  ISprintGroup,
} from './interfaces/schedule.interface';
import { ChecklistItem } from '../checklists/schemas/checklist-item.schema';

@Injectable()
export class ScheduleService {
  constructor(
    private readonly trelloService: TrelloService,
    @InjectModel(Card.name) private readonly cardModel: Model<Card>,
    @InjectModel(ChecklistItem.name) private readonly checklistItemModel: Model<ChecklistItem>,
  ) {}

  async getScheduleForBoard({
    boardId,
    trelloAccessToken,
  }: {
    boardId: string;
    trelloAccessToken: string;
  }): Promise<IBoardSchedule> {
    const trelloCards = await this.trelloService.getCards(boardId, trelloAccessToken);
    const cards = await this.mapTrelloCardsToSchedule(boardId, trelloCards);

    return {
      id: boardId,
      cards,
    };
  }

  async getScheduleGroupBySprint({
    boardId,
    trelloAccessToken,
  }: {
    boardId: string;
    trelloAccessToken: string;
  }): Promise<ISprintGroup[]> {
    const trelloCards = await this.trelloService.getCards(boardId, trelloAccessToken);
    const mappedCards = await this.mapTrelloCardsToSchedule(boardId, trelloCards);
    const cardsBySprint = new Map<number, ICardWithMembers[]>();

    for (const card of mappedCards) {
      const sprintValue = card.metadata?.sprint ?? 0;
      const sprintCards = cardsBySprint.get(sprintValue) ?? [];
      sprintCards.push(card);
      cardsBySprint.set(sprintValue, sprintCards);
    }

    return [...cardsBySprint.entries()].sort((a, b) => a[0] - b[0]).map(([sprint, cards]) => ({ sprint, cards }));
  }

  private async mapTrelloCardsToSchedule(boardId: string, trelloCards: any[]): Promise<ICardWithMembers[]> {
    const [boardCards, checklistMeta] = await Promise.all([
      this.cardModel.find({ boardId }),
      this.checklistItemModel.find({ boardId }),
    ]);

    const cardDataByTrelloId = new Map<string, Card>(boardCards.map(card => [card.trelloCardId, card]));
    const checklistMetaByTrelloId = new Map<string, ChecklistItem>(
      checklistMeta.map(item => [item.trelloChecklistItemId, item]),
    );

    return trelloCards.map(card => {
      const checklists: IChecklistWithMetadata[] = card.checklists.map(checklist => ({
        ...checklist,
        checkItems: checklist.checkItems.map(
          checkItem =>
            ({
              ...checkItem,
              metadata: checklistMetaByTrelloId.get(checkItem.id) ?? null,
            }) as ICheckItemWithMetadata,
        ),
      }));

      return {
        ...card,
        idList: card.idList ?? '',
        idMembers: card.members.map(m => m.id),
        dueComplete: card.dueComplete ?? false,
        members: card.members,
        checklists,
        metadata: cardDataByTrelloId.get(card.id) ?? null,
      } as ICardWithMembers;
    });
  }
}

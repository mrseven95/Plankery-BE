import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Card } from '../card/schemas/card.schema';
import { TrelloService } from '../trello/trello.service';
import { IBoardMember, IBoardSchedule, ICardWithMembers, ISprintGroup } from './interfaces/schedule.interface';

@Injectable()
export class ScheduleService {
  constructor(
    private readonly trelloService: TrelloService,
    @InjectModel(Card.name) private readonly cardModel: Model<Card>,
  ) {}
  async getScheduleForBoard({
    boardId,
    trelloAccessToken,
  }: {
    boardId: string;
    trelloAccessToken: string;
  }): Promise<IBoardSchedule> {
    const trelloBoardNestedData = await this.trelloService.getTrelloBoardNestedData(boardId, trelloAccessToken);
    const boardCards = await this.cardModel.find({ boardId });
    const cardDataByTrelloId = new Map<string, Card>(boardCards.map(card => [card.trelloCardId, card]));
    const membersById = new Map(trelloBoardNestedData.members.map(member => [member.id, member]));
    const cardsByListId = new Map<string, ICardWithMembers[]>();

    for (const card of trelloBoardNestedData.cards) {
      const members = card.idMembers
        .map(memberId => membersById.get(memberId))
        .filter((member): member is IBoardMember => Boolean(member));
      const cardWithMembers: ICardWithMembers = {
        ...card,
        members,
        metadata: cardDataByTrelloId.get(card.id) ?? null,
      };
      const listCards = cardsByListId.get(card.idList) ?? [];
      listCards.push(cardWithMembers);
      cardsByListId.set(card.idList, listCards);
    }

    return {
      id: trelloBoardNestedData.id,
      name: trelloBoardNestedData.name,
      lists: trelloBoardNestedData.lists.map(list => ({
        ...list,
        cards: cardsByListId.get(list.id) ?? [],
      })),
    };
  }

  async getScheduleGroupBySprint({
    boardId,
    trelloAccessToken,
  }: {
    boardId: string;
    trelloAccessToken: string;
  }): Promise<ISprintGroup[]> {
    const trelloBoardNestedData = await this.trelloService.getTrelloBoardNestedData(boardId, trelloAccessToken);
    const boardCards = await this.cardModel.find({ boardId });
    const cardDataByTrelloId = new Map<string, Card>(boardCards.map(card => [card.trelloCardId, card]));
    const membersById = new Map(trelloBoardNestedData.members.map(member => [member.id, member]));
    const cardsBySprint = new Map<number, ICardWithMembers[]>();

    for (const card of trelloBoardNestedData.cards) {
      const members = card.idMembers
        .map(memberId => membersById.get(memberId))
        .filter((member): member is IBoardMember => Boolean(member));
      const metadata = cardDataByTrelloId.get(card.id) ?? null;
      const sprintValue = metadata?.sprint ?? 0;
      const cardWithMembers: ICardWithMembers = {
        ...card,
        members,
        metadata,
      };

      const sprintCards = cardsBySprint.get(sprintValue) ?? [];
      sprintCards.push(cardWithMembers);
      cardsBySprint.set(sprintValue, sprintCards);
    }

    return [...cardsBySprint.entries()].sort((a, b) => a[0] - b[0]).map(([sprint, cards]) => ({ sprint, cards }));
  }
}

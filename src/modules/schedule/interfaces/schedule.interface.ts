import { Card } from 'src/modules/card/schemas/card.schema';
import { ChecklistItem } from 'src/modules/checklists/schemas/checklist-item.schema';
import { TrelloCheckItem, TrelloChecklist } from 'src/modules/trello/types/trello-card-response.type';

export interface IBoardMember {
  id: string;
  fullName: string;
  initials: string;
  username: string;
  avatarUrl: string;
}

export interface ICardWithMembers {
  id: string;
  name: string;
  desc: string;
  idList: string;
  start: string;
  due: string;
  idMembers: string[];
  dueComplete: boolean;
  members: IBoardMember[];
  checklists: IChecklistWithMetadata[];
  metadata: Card | null;
}

export interface IChecklistWithMetadata extends Omit<TrelloChecklist, 'checkItems'> {
  checkItems: ICheckItemWithMetadata[];
}

export interface ICheckItemWithMetadata extends TrelloCheckItem {
  metadata: ChecklistItem | null;
}

export interface IListWithCards {
  id: string;
  name: string;
  cards: ICardWithMembers[];
}

export interface IBoardSchedule {
  id: string;
  cards: ICardWithMembers[];
}

export interface ISprintGroup {
  sprint: number;
  cards: ICardWithMembers[];
}

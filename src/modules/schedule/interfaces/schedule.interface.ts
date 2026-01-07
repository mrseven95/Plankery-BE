import { Card } from 'src/modules/card/schemas/card.schema';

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
  metadata: Card | null;
}

export interface IListWithCards {
  id: string;
  name: string;
  cards: ICardWithMembers[];
}

export interface IBoardSchedule {
  id: string;
  name: string;
  lists: IListWithCards[];
}

export interface ISprintGroup {
  sprint: number;
  cards: ICardWithMembers[];
}

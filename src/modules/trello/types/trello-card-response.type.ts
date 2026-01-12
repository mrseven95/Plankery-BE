export interface TrelloCardResponse {
  id: string;
  name: string;
  desc: string;
  start: string | null;
  due: string | null;
  checklists: TrelloChecklist[];
  members: TrelloMember[];
}

export interface TrelloChecklist {
  id: string;
  name: string;
  idBoard: string;
  idCard: string;
  pos: number;
  checkItems: TrelloCheckItem[];
}

export interface TrelloCheckItem {
  id: string;
  name: string;
  nameData?: {
    emoji: Record<string, any>;
  };
  pos: number;
  state: 'incomplete' | 'complete' | string;
  due: string | null;
  dueReminder: string | number | null;
  idMember: string | null;
  idChecklist: string;
}

export interface TrelloMember {
  id: string;
  activityBlocked: boolean;
  avatarHash: string | null;
  avatarUrl: string | null;
  fullName: string;
  idMemberReferrer: string | null;
  initials: string;
  nonPublic: Record<string, any>;
  nonPublicAvailable: boolean;
  username: string;
}

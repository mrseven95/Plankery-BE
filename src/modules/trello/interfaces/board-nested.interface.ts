/**
 * Interface for the nested data of a Trello board
 */
export interface IBoardNestedData {
  id: string;
  name: string;
  lists: {
    id: string;
    name: string;
  }[];
  cards: {
    id: string;
    name: string;
    desc: string;
    idList: string;
    start: string;
    due: string;
    idMembers: string[];
    dueComplete: boolean;
  }[];
  members: {
    id: string;
    fullName: string;
    initials: string;
    username: string;
    avatarUrl: string;
  }[];
}

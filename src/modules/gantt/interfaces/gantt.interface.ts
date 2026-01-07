export class GanttData {
  board: {
    id: string;
    name: string;
    cards: {
      id: string;
      name: string;
    }[];
    lists: {
      id: string;
      name: string;
    }[];
  };
}

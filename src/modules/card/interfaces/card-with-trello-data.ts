import { Card } from '../schemas/card.schema';

export interface ICardWithTrelloData extends Card {
  trelloData: Record<string, unknown>;
}

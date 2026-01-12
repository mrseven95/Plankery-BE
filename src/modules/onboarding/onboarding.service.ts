import { Injectable, NotFoundException } from '@nestjs/common';
import { CardService } from '../card/card.service';
import { ChecklistsService } from '../checklists/checklists.service';
import { TrelloService } from '../trello/trello.service';
import { UserService } from '../user/services/user.service';
import { TrelloCardResponse, TrelloCheckItem, TrelloChecklist } from '../trello/types/trello-card-response.type';

@Injectable()
export class OnboardingService {
  constructor(
    private readonly trelloService: TrelloService,
    private readonly cardService: CardService,
    private readonly userService: UserService,
    private readonly checklistsService: ChecklistsService,
  ) {}

  async initMetadataForTrelloCards(boardId: string, trelloCards: TrelloCardResponse[]) {
    const createdCards = await Promise.all(
      trelloCards.map(card =>
        this.cardService.createCard({
          trelloCardId: card.id as string,
          boardId,
        }),
      ),
    );

    return createdCards;
  }

  async initMetadataForChecklistItems(boardId: string, trelloChecklistItems: TrelloCheckItem[]) {
    const createdChecklistItems = await Promise.all(
      trelloChecklistItems.map(checkItem =>
        this.checklistsService.createChecklistItem({
          idChecklist: checkItem.idChecklist,
          boardId,
          trelloChecklistItemId: checkItem.id,
        }),
      ),
    );

    return createdChecklistItems;
  }

  async initialAppData({
    boardId,
    trelloAccessToken,
    userId,
  }: {
    boardId: string;
    trelloAccessToken: string;
    userId: string;
  }) {
    const user = await this.userService.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const cards = await this.trelloService.getCards(boardId, trelloAccessToken);
    const cardCheckItems = cards.flatMap(card => card.checklists.flatMap(checklist => checklist.checkItems));

    const [initCards, initChecklistItems] = await Promise.all([
      this.initMetadataForTrelloCards(boardId, cards),
      this.initMetadataForChecklistItems(boardId, cardCheckItems),
    ]);

    if (!user.trelloInitializedBoards.includes(boardId)) {
      user.trelloInitializedBoards.push(boardId);
      await user.save();
    }

    return {
      cards: initCards,
      checklistItems: initChecklistItems,
    };
  }
}

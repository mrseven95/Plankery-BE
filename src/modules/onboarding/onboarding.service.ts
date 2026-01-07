import { HttpService } from '@nestjs/axios';
import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TrelloService } from '../trello/trello.service';
import { CardService } from '../card/card.service';
import { ListService } from '../list/list.service';
import { UserService } from '../user/services/user.service';

@Injectable()
export class OnboardingService {
  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
    private readonly trelloService: TrelloService,
    private readonly cardService: CardService,
    private readonly listService: ListService,
    private readonly userService: UserService,
  ) {}

  async initProgressForTrelloCards(boardId: string, trelloAccessToken: string) {
    const cards = await this.trelloService.getCards(boardId, trelloAccessToken);

    const createdCards = await Promise.all(
      cards.map(card =>
        this.cardService.createCard({
          trelloCardId: card.id as string,
          progress: 0,
          boardId,
        }),
      ),
    );

    return createdCards;
  }

  async initProgressForTrelloLists(boardId: string, trelloAccessToken: string) {
    const lists = await this.trelloService.getLists(boardId, trelloAccessToken);
    const createdLists = await Promise.all(
      lists.map(list =>
        this.listService.createList({
          trelloListId: list.id as string,
          startDate: new Date(),
          dueDate: new Date(),
          boardId,
        }),
      ),
    );
    return createdLists;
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

    const [initCards, initLists] = await Promise.all([
      this.initProgressForTrelloCards(boardId, trelloAccessToken),
      this.initProgressForTrelloLists(boardId, trelloAccessToken),
    ]);

    if (!user.trelloInitializedBoards.includes(boardId)) {
      user.trelloInitializedBoards.push(boardId);
      await user.save();
    }

    return {
      cards: initCards,
      lists: initLists,
    };
  }
}

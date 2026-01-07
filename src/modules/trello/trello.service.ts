import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { IBoardNestedData } from './interfaces/board-nested.interface';

@Injectable()
export class TrelloService {
  private readonly trelloKey: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    this.trelloKey = this.configService.get<string>('trello.key') ?? '';
  }

  async createCustomField(params: {
    trelloAccessToken: string;
    idModel: string;
    name: string;
    type: 'checkbox' | 'date' | 'list' | 'number' | 'text';
  }): Promise<Record<string, unknown>> {
    const { idModel, name, type, trelloAccessToken } = params;
    const bodyData = {
      idModel,
      name,
      type,
      modelType: 'board',
    };

    const response = await firstValueFrom(
      this.httpService.post<Record<string, unknown>>(`https://api.trello.com/1/customFields`, bodyData, {
        params: {
          key: this.trelloKey,
          token: trelloAccessToken,
        },
      }),
    );
    return response.data;
  }

  async getCards(boardId: string, trelloAccessToken: string): Promise<Record<string, unknown>[]> {
    const response = await firstValueFrom(
      this.httpService.get<Record<string, unknown>[]>(`https://api.trello.com/1/boards/${boardId}/cards`, {
        params: {
          key: this.trelloKey,
          token: trelloAccessToken,
        },
      }),
    );
    return response.data;
  }

  async getLists(boardId: string, trelloAccessToken: string): Promise<Record<string, unknown>[]> {
    const response = await firstValueFrom(
      this.httpService.get<Record<string, unknown>[]>(`https://api.trello.com/1/boards/${boardId}/lists`, {
        params: {
          key: this.trelloKey,
          token: trelloAccessToken,
        },
      }),
    );
    return response.data;
  }

  async getTrelloBoardNestedData(boardId: string, trelloAccessToken: string): Promise<IBoardNestedData> {
    const response = await firstValueFrom(
      this.httpService.get<IBoardNestedData>(`https://api.trello.com/1/boards/${boardId}`, {
        params: {
          key: this.trelloKey,
          token: trelloAccessToken,
          lists: 'all',
          cards: 'all',
          checklists: 'all',
          card_fields: 'name,desc,idList,start,due,idMembers,dueComplete,members',
          list_fields: 'name,id',
          members: 'all',
          member_fields: 'id,fullName,initials,username,avatarUrl',
          fields: 'name,id',
        },
      }),
    );
    return response.data;
  }
}

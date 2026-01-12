import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { TrelloCardResponse } from './types/trello-card-response.type';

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

  async getChecklists(boardId: string, trelloAccessToken: string): Promise<Record<string, unknown>[]> {
    const response = await firstValueFrom(
      this.httpService.get<Record<string, unknown>[]>(`https://api.trello.com/1/boards/${boardId}/checklists`, {
        params: {
          key: this.trelloKey,
          token: trelloAccessToken,
          checkItems: 'all',
          checkItem_fields: 'id,name,state,pos',
        },
      }),
    );
    return response.data;
  }

  async getCards(boardId: string, trelloAccessToken: string): Promise<TrelloCardResponse[]> {
    const response = await firstValueFrom(
      this.httpService.get<TrelloCardResponse[]>(`https://api.trello.com/1/boards/${boardId}/cards`, {
        params: {
          key: this.trelloKey,
          token: trelloAccessToken,
          checklists: 'all',
          fields: 'name,desc,start,due,members,idList,dueComplete',
          members: true,
        },
      }),
    );
    return response.data;
  }
}

import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { firstValueFrom } from 'rxjs';
import { GanttData } from './interfaces/gantt.interface';

@Injectable()
export class GanttService {
  constructor(private readonly httpService: HttpService) {}

  async getGanttData({
    boardId,
    trelloAccessToken,
  }: {
    boardId: string;
    trelloAccessToken: string;
  }): Promise<GanttData> {
    console.log('Get board id', boardId);
    const boardResponse = await firstValueFrom(
      this.httpService.get<GanttData['board']>(`https://api.trello.com/1/boards/${boardId}`, {
        params: {
          key: process.env.TRELLO_KEY,
          token: trelloAccessToken,
          fields: 'name',
          cards: 'all',
          lists: 'all',
          checklists: 'all',
          card_fields: 'name,due,start,dueComplete,idList',
          list_fields: 'name',
        },
      }),
    ).catch(error => {
      console.error(error);
      throw new Error('Failed to get board data');
    });
    return {
      board: boardResponse.data,
    };
  }
}

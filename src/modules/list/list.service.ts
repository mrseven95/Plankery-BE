// implement trello list service

import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { List } from './schemas/list.schema';

@Injectable()
export class ListService {
  constructor(@InjectModel(List.name) private readonly listModel: Model<List>) {}

  getListByTrelloListId(trelloListId: string): Promise<List | null> {
    return this.listModel.findOne({ trelloListId });
  }

  async createList(list: List): Promise<List> {
    const existingList = await this.listModel.findOne({ trelloListId: list.trelloListId });
    if (existingList) {
      return existingList;
    }
    return this.listModel.create(list);
  }

  updateListByTrelloListId(trelloListId: string, list: Partial<List>): Promise<List | null> {
    return this.listModel.findOneAndUpdate({ trelloListId }, list, { new: true });
  }
}

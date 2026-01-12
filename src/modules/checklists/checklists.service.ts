import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ChecklistItem } from './schemas/checklist-item.schema';

@Injectable()
export class ChecklistsService {
  constructor(
    @InjectModel(ChecklistItem.name)
    private readonly checklistItemModel: Model<ChecklistItem>,
  ) {}

  /**
   * Get all checklist items for a specific checklist
   * @param idChecklist - The ID of the checklist
   * @returns Array of checklist items
   */
  async getChecklistItems(idChecklist: string): Promise<ChecklistItem[]> {
    return this.checklistItemModel.find({ idChecklist }).exec();
  }

  /**
   * Get all checklist items for a specific board
   * @param boardId - The ID of the board
   * @returns Array of checklist items
   */
  async getChecklistItemsByBoardId(boardId: string): Promise<ChecklistItem[]> {
    return this.checklistItemModel.find({ boardId }).exec();
  }

  /**
   * Create a new checklist item or return existing one
   * @param createData - Data for creating a new checklist item
   * @returns The created or existing checklist item
   */
  async createChecklistItem(createData: ChecklistItem): Promise<ChecklistItem> {
    return this.checklistItemModel
      .findOneAndUpdate(
        { trelloChecklistItemId: createData.trelloChecklistItemId },
        { $setOnInsert: createData },
        { upsert: true, new: true },
      )
      .exec() as Promise<ChecklistItem>;
  }

  /**
   * Update an existing checklist item
   * @param id - The ID of the checklist item to update
   * @param updateData - Partial data to update
   * @returns The updated checklist item
   */
  async updateChecklistItem(id: string, updateData: Partial<ChecklistItem>): Promise<ChecklistItem | null> {
    return this.checklistItemModel.findByIdAndUpdate(id, updateData, { new: true }).exec();
  }
}

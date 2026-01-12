import { Body, Controller, Get, Param, Post, Put, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiParam, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ChecklistsService } from './checklists.service';
import { ChecklistItem } from './schemas/checklist-item.schema';

@ApiTags('Checklists')
@Controller('checklists')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
export class ChecklistsController {
  constructor(private readonly checklistsService: ChecklistsService) {}

  @Get('items')
  @ApiOperation({ summary: 'Get checklist items by checklist ID or board ID' })
  @ApiQuery({ name: 'idChecklist', required: false, description: 'Trello checklist ID' })
  @ApiQuery({ name: 'boardId', required: false, description: 'Board ID' })
  @ApiResponse({ status: 200, description: 'Checklist items retrieved successfully' })
  getChecklistItems(
    @Query('idChecklist') idChecklist?: string,
    @Query('boardId') boardId?: string,
  ): Promise<ChecklistItem[]> {
    if (idChecklist) {
      return this.checklistsService.getChecklistItems(idChecklist);
    }
    if (boardId) {
      return this.checklistsService.getChecklistItemsByBoardId(boardId);
    }
    // If neither is provided, you could return all items or throw an error
    throw new Error('Either idChecklist or boardId query parameter is required');
  }

  @Post('items')
  @ApiOperation({ summary: 'Create a new checklist item' })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['idChecklist', 'boardId', 'trelloChecklistItemId'],
      properties: {
        idChecklist: { type: 'string', description: 'Trello checklist ID' },
        boardId: { type: 'string', description: 'Board ID' },
        trelloChecklistItemId: { type: 'string', description: 'Trello checklist item ID' },
        planProgress: { type: 'number', description: 'Planned progress (0-100)', default: 0 },
        planStartDate: { type: 'string', format: 'date-time', nullable: true },
        planEndDate: { type: 'string', format: 'date-time', nullable: true },
        estimateHours: { type: 'number', description: 'Estimated hours', default: 0 },
        actualProgress: { type: 'number', description: 'Actual progress (0-100)', default: 0 },
        actualStartDate: { type: 'string', format: 'date-time', nullable: true },
        actualEndDate: { type: 'string', format: 'date-time', nullable: true },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Checklist item created successfully' })
  createChecklistItem(
    @Body()
    body: {
      idChecklist: string;
      boardId: string;
      trelloChecklistItemId: string;
      planProgress?: number;
      planStartDate?: Date | null;
      planEndDate?: Date | null;
      estimateHours?: number;
      actualProgress?: number;
      actualStartDate?: Date | null;
      actualEndDate?: Date | null;
    },
  ): Promise<ChecklistItem> {
    return this.checklistsService.createChecklistItem(body);
  }

  @Put('items/:id')
  @ApiOperation({ summary: 'Update an existing checklist item' })
  @ApiParam({ name: 'id', description: 'Checklist item ID' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        planProgress: { type: 'number', description: 'Planned progress (0-100)' },
        planStartDate: { type: 'string', format: 'date-time', nullable: true },
        planEndDate: { type: 'string', format: 'date-time', nullable: true },
        estimateHours: { type: 'number', description: 'Estimated hours' },
        actualProgress: { type: 'number', description: 'Actual progress (0-100)' },
        actualStartDate: { type: 'string', format: 'date-time', nullable: true },
        actualEndDate: { type: 'string', format: 'date-time', nullable: true },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Checklist item updated successfully' })
  @ApiResponse({ status: 404, description: 'Checklist item not found' })
  updateChecklistItem(
    @Param('id') id: string,
    @Body()
    body: {
      planProgress?: number;
      planStartDate?: Date | null;
      planEndDate?: Date | null;
      estimateHours?: number;
      actualProgress?: number;
      actualStartDate?: Date | null;
      actualEndDate?: Date | null;
    },
  ): Promise<ChecklistItem | null> {
    return this.checklistsService.updateChecklistItem(id, body);
  }
}

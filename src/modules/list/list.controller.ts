// implement trello list controller
import { Body, Controller, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBody, ApiBearerAuth } from '@nestjs/swagger';
import { ListService } from './list.service';
import { List } from './schemas/list.schema';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('List')
@Controller('list')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
export class ListController {
  constructor(private readonly listService: ListService) {}

  @Get(':trelloListId')
  @ApiOperation({ summary: 'Get trello list by ID' })
  @ApiParam({ name: 'trelloListId', description: 'Trello list ID' })
  @ApiResponse({ status: 200, description: 'Trello list retrieved successfully' })
  getListByTrelloListId(@Param('trelloListId') trelloListId: string) {
    return this.listService.getListByTrelloListId(trelloListId);
  }

  @Post()
  @ApiOperation({ summary: 'Create trello list' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: { trelloListId: { type: 'string' }, startDate: { type: 'string' }, dueDate: { type: 'string' } },
    },
  })
  @ApiResponse({ status: 200, description: 'Trello list created successfully' })
  createList(@Body() body: List): Promise<List> {
    return this.listService.createList(body);
  }

  @Put(':trelloListId')
  @ApiOperation({ summary: 'Update trello list' })
  @ApiParam({ name: 'trelloListId', description: 'Trello list ID' })
  @ApiBody({ schema: { type: 'object', properties: { startDate: { type: 'string' }, dueDate: { type: 'string' } } } })
  @ApiResponse({ status: 200, description: 'Trello list updated successfully' })
  updateListByTrelloListId(
    @Param('trelloListId') trelloListId: string,
    @Body() body: Partial<List>,
  ): Promise<List | null> {
    return this.listService.updateListByTrelloListId(trelloListId, body);
  }
}

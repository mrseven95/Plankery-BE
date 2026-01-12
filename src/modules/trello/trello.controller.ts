import { Body, Controller, Get, Post, Query, Request, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import type { AuthenticatedRequest } from '../auth/interfaces/request.interface';
import { TrelloService } from './trello.service';
import { TrelloCardResponse } from './types/trello-card-response.type';

@Controller('trello')
@ApiTags('Trello')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
export class TrelloController {
  constructor(private readonly trelloService: TrelloService) {}

  @Post('custom-fields')
  @ApiOperation({ summary: 'Create custom field' })
  @ApiResponse({ status: 200, description: 'Custom field created successfully' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        idModel: { type: 'string', description: 'The ID of the board to create the custom field for' },
        name: { type: 'string', description: 'The name of the custom field' },
        type: {
          type: 'string',
          description: 'The type of the custom field',
          enum: ['number', 'checkbox', 'date', 'list', 'text'],
        },
      },
      required: ['idModel', 'name', 'type'],
    },
  })
  createCustomField(
    @Request() req: AuthenticatedRequest,
    @Body() body: { idModel: string; name: string; type: 'number' | 'checkbox' | 'date' | 'list' | 'text' },
  ) {
    return this.trelloService.createCustomField({
      idModel: body.idModel,
      name: body.name,
      type: body.type,
      trelloAccessToken: req.user.trelloAccessToken!,
    });
  }

  @Get('lists')
  @ApiOperation({ summary: 'Get lists' })
  @ApiResponse({ status: 200, description: 'Lists retrieved successfully' })
  getLists(@Request() req: AuthenticatedRequest, @Query('boardId') boardId: string) {
    return this.trelloService.getLists(boardId, req.user.trelloAccessToken!);
  }

  @Get('cards-with-checklists')
  @ApiOperation({ summary: 'Get cards with checklists' })
  @ApiResponse({ status: 200, description: 'Cards with checklists retrieved successfully', type: [Object] })
  getCards(@Request() req: AuthenticatedRequest, @Query('boardId') boardId: string): Promise<TrelloCardResponse[]> {
    return this.trelloService.getCards(boardId, req.user.trelloAccessToken!);
  }
}

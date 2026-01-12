import { Body, Controller, Get, Param, Post, Put, Query, Request, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import type { AuthenticatedRequest } from '../auth/interfaces/request.interface';
import { CardService } from './card.service';
import { Card } from './schemas/card.schema';

@ApiTags('Card')
@Controller('cards')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
export class CardController {
  constructor(private readonly cardService: CardService) {}

  @Get(':trelloCardId')
  @ApiOperation({ summary: 'Get card by Trello card ID' })
  @ApiParam({ name: 'trelloCardId', description: 'Trello card ID' })
  @ApiResponse({ status: 200, description: 'Card retrieved successfully' })
  getCardByTrelloCardId(@Param('trelloCardId') trelloCardId: string) {
    return this.cardService.getCardByTrelloCardId(trelloCardId);
  }

  @Put(':trelloCardId/progress')
  @ApiOperation({ summary: 'Update card progress by Trello card ID' })
  @ApiParam({ name: 'trelloCardId', description: 'Trello card ID' })
  @ApiResponse({ status: 200, description: 'Card progress updated successfully' })
  updateCardProgress(@Param('trelloCardId') trelloCardId: string, @Body('progress') progress: number) {
    return this.cardService.updateCardProgress(trelloCardId, progress);
  }

  @Post()
  @ApiOperation({ summary: 'Create card' })
  @ApiBody({
    schema: { type: 'object', properties: { trelloCardId: { type: 'string' }, progress: { type: 'number' } } },
  })
  @ApiResponse({ status: 200, description: 'Card created successfully' })
  createCard(@Body() body: { trelloCardId: string; planProgress: number; boardId: string }): Promise<Card> {
    return this.cardService.createCard({
      trelloCardId: body.trelloCardId,
      planProgress: body.planProgress,
      boardId: body.boardId,
    });
  }

  @Get()
  @ApiOperation({ summary: 'Get all cards' })
  @ApiResponse({ status: 200, description: 'Cards retrieved successfully' })
  getAllCards(
    @Request() req: AuthenticatedRequest,
    @Query('shouldIncludeTrelloData') shouldIncludeTrelloData?: boolean,
    @Query('boardId') boardId: string = '',
  ) {
    if (shouldIncludeTrelloData) {
      return this.cardService.getCardsWithTrelloData(boardId, req.user.trelloAccessToken!);
    }
    return this.cardService.getCardsByBoardId(boardId);
  }

  @Put(':trelloCardId')
  @ApiOperation({ summary: 'Update card' })
  @ApiParam({ name: 'trelloCardId', description: 'Trello card ID' })
  @ApiBody({ schema: { type: 'object', properties: { progress: { type: 'number' } } } })
  @ApiResponse({ status: 200, description: 'Card updated successfully' })
  updateCardByTrelloCardId(@Param('trelloCardId') trelloCardId: string, @Body() body: Partial<Card>) {
    return this.cardService.updateCardByTrelloCardId(trelloCardId, body);
  }
}

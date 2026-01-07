import { Controller, Get, Param, Query, Request, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { AuthenticatedRequest } from '../auth/interfaces/request.interface';
import { ScheduleService } from './schedule.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('schedule')
@ApiTags('Schedule')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
export class ScheduleController {
  constructor(private readonly scheduleService: ScheduleService) {}
  @Get(':boardId')
  @ApiOperation({ summary: 'Get schedule for board' })
  @ApiResponse({ status: 200, description: 'Schedule retrieved successfully' })
  @ApiQuery({ name: 'groupBy', type: String, required: false, enum: ['list', 'sprint'] })
  getScheduleForBoard(
    @Request() req: AuthenticatedRequest,
    @Param('boardId') boardId: string,
    @Query('groupBy') groupBy?: 'list' | 'sprint',
  ) {
    if (groupBy === 'sprint') {
      return this.scheduleService.getScheduleGroupBySprint({
        boardId,
        trelloAccessToken: req.user.trelloAccessToken ?? '',
      });
    }
    return this.scheduleService.getScheduleForBoard({ boardId, trelloAccessToken: req.user.trelloAccessToken ?? '' });
  }
}

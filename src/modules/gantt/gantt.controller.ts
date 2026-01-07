import { Controller, Get, Param, Request, UseGuards } from '@nestjs/common';
import { GanttService } from './gantt.service';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import type { AuthenticatedRequest } from '../auth/interfaces/request.interface';

@Controller('gantt')
@ApiTags('Gantt')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
export class GanttController {
  constructor(private readonly ganttService: GanttService) {}

  @Get(':boardId')
  @ApiOperation({ summary: 'Get Gantt data' })
  @ApiResponse({ status: 200, description: 'Gantt data retrieved successfully' })
  getGanttData(@Request() req: AuthenticatedRequest, @Param('boardId') boardId: string) {
    return this.ganttService.getGanttData({ boardId, trelloAccessToken: req.user.trelloAccessToken ?? '' });
  }
}

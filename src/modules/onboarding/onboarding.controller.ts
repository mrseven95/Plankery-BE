import { Body, Controller, Post, UseGuards, Request } from '@nestjs/common';
import { OnboardingService } from './onboarding.service';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import type { AuthenticatedRequest } from '../auth/interfaces/request.interface';

@Controller('onboarding')
@ApiTags('Onboarding')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
export class OnboardingController {
  constructor(private readonly onboardingService: OnboardingService) {}

  @Post('initial-data-for-board')
  @ApiOperation({ summary: 'Initial data for board' })
  @ApiResponse({ status: 200, description: 'Initial data retrieved successfully' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        boardId: { type: 'string' },
      },
    },
  })
  initialData(@Request() req: AuthenticatedRequest, @Body() body: { boardId: string }) {
    return this.onboardingService.initialAppData({
      boardId: body.boardId,
      trelloAccessToken: req.user.trelloAccessToken ?? '',
      userId: req.user.id ?? '',
    });
  }
}

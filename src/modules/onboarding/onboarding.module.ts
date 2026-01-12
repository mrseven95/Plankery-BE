// implement onboarding module

import { Module } from '@nestjs/common';
import { OnboardingController } from './onboarding.controller';
import { OnboardingService } from './onboarding.service';
import { HttpModule } from '@nestjs/axios';
import { TrelloModule } from '../trello/trello.module';
import { CardModule } from '../card/card.module';
import { ListModule } from '../list/list.module';
import { UserModule } from '../user/user.module';
import { ChecklistsModule } from '../checklists/checklists.module';

@Module({
  imports: [HttpModule, TrelloModule, CardModule, ListModule, UserModule, ChecklistsModule],
  controllers: [OnboardingController],
  providers: [OnboardingService],
})
export class OnboardingModule {}

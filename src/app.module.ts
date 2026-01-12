import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { configuration } from './configs';
import { AuthModule } from './modules/auth/auth.module';
import { UserModule } from './modules/user/user.module';
import { GlobalCacheModule } from './common/cache/cache.module';
import { GanttModule } from './modules/gantt/gantt.module';
import { OnboardingModule } from './modules/onboarding/onboarding.module';
import { TrelloModule } from './modules/trello/trello.module';
import { ListModule } from './modules/list/list.module';
import { CardModule } from './modules/card/card.module';
import { ScheduleModule } from './modules/schedule/schedule.module';
import { ChecklistsModule } from './modules/checklists/checklists.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      envFilePath: ['.env.local', '.env'],
    }),
    MongooseModule.forRootAsync({
      useFactory: () => ({
        uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/plankery',
      }),
    }),
    GlobalCacheModule,
    AuthModule,
    UserModule,
    GanttModule,
    OnboardingModule,
    TrelloModule,
    ListModule,
    CardModule,
    ScheduleModule,
    ChecklistsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}

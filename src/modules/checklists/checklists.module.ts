import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ChecklistsController } from './checklists.controller';
import { ChecklistsService } from './checklists.service';
import { ChecklistItem, ChecklistItemSchema } from './schemas/checklist-item.schema';

@Module({
  imports: [HttpModule, MongooseModule.forFeature([{ name: ChecklistItem.name, schema: ChecklistItemSchema }])],
  controllers: [ChecklistsController],
  providers: [ChecklistsService],
  exports: [ChecklistsService],
})
export class ChecklistsModule {}

import { Module } from '@nestjs/common';

import { AuditLogsModule } from '../audit-logs/audit-logs.module';
import {
  AdminProjectCategoriesController,
  AdminProjectsController,
  PublicProjectCategoriesController,
  PublicProjectsController,
} from './projects.controller';
import { ProjectsService } from './projects.service';

@Module({
  imports: [AuditLogsModule],
  controllers: [
    PublicProjectsController,
    AdminProjectsController,
    PublicProjectCategoriesController,
    AdminProjectCategoriesController,
  ],
  providers: [ProjectsService],
  exports: [ProjectsService],
})
export class ProjectsModule {}

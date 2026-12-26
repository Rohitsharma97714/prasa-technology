import { Module } from '@nestjs/common';

import { AuditLogsModule } from '../audit-logs/audit-logs.module';
import {
  AdminBlogCategoriesController,
  AdminBlogsController,
  AdminBlogTagsController,
  PublicBlogCategoriesController,
  PublicBlogsController,
  PublicBlogTagsController,
} from './blogs.controller';
import { BlogSchedulerService } from './blog-scheduler.service';
import { BlogsService } from './blogs.service';

@Module({
  imports: [AuditLogsModule],
  controllers: [
    PublicBlogsController,
    AdminBlogsController,
    PublicBlogCategoriesController,
    AdminBlogCategoriesController,
    PublicBlogTagsController,
    AdminBlogTagsController,
  ],
  providers: [BlogsService, BlogSchedulerService],
  exports: [BlogsService],
})
export class BlogsModule {}

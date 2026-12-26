import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { BlogsService } from './blogs.service';

export const BLOG_SCHEDULER_INTERVAL_MS = 30_000;

@Injectable()
export class BlogSchedulerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(BlogSchedulerService.name);
  private timer: NodeJS.Timeout | undefined;
  private runInProgress = false;

  constructor(
    private readonly blogs: BlogsService,
    private readonly config: ConfigService,
  ) {}

  onModuleInit(): void {
    if (this.config.get<string>('NODE_ENV') === 'test') {
      return;
    }

    this.timer = setInterval(() => {
      if (this.runInProgress) {
        return;
      }
      this.runInProgress = true;
      void this.blogs.publishDueScheduledPosts()
        .catch(() => {
          this.logger.error('Scheduled blog publication run failed.');
        })
        .finally(() => {
          this.runInProgress = false;
        });
    }, BLOG_SCHEDULER_INTERVAL_MS);
    this.timer.unref();
  }

  onModuleDestroy(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = undefined;
    }
  }
}

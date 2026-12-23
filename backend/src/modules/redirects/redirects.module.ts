import { Module } from '@nestjs/common';

import { AuditLogsModule } from '../audit-logs/audit-logs.module';
import {
  AdminRedirectsController,
  PublicRedirectsController,
} from './redirects.controller';
import { RedirectsService } from './redirects.service';

@Module({
  imports: [AuditLogsModule],
  controllers: [PublicRedirectsController, AdminRedirectsController],
  providers: [RedirectsService],
  exports: [RedirectsService],
})
export class RedirectsModule {}

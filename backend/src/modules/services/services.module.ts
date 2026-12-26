import { Module } from '@nestjs/common';

import { AuditLogsModule } from '../audit-logs/audit-logs.module';
import { ServicesService } from './services.service';
import {
  AdminServicesController,
  PublicServicesController,
} from './services.controller';

@Module({
  imports: [AuditLogsModule],
  controllers: [PublicServicesController, AdminServicesController],
  providers: [ServicesService],
  exports: [ServicesService],
})
export class ServicesModule {}

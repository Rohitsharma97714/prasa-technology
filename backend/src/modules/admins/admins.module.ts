import { Module } from '@nestjs/common';

import { AuditLogsModule } from '../audit-logs/audit-logs.module';
import { RolesModule } from '../roles/roles.module';
import { AdminsService } from './admins.service';

@Module({
  imports: [AuditLogsModule, RolesModule],
  providers: [AdminsService],
  exports: [AdminsService],
})
export class AdminsModule {}

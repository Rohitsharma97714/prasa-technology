import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';
import {
  ActivityLogsController, DashboardController, PermissionsController,
  RolesController, UsersController,
} from './administration.controller';
import { AdministrationService } from './administration.service';
import { ReportingService } from './reporting.service';

@Module({
  imports: [AuthModule, AuditLogsModule],
  controllers: [UsersController, RolesController, PermissionsController, DashboardController, ActivityLogsController],
  providers: [AdministrationService, ReportingService],
})
export class AdministrationModule {}

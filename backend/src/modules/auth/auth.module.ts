import { Module } from '@nestjs/common';

import { CsrfService } from '../../common/services/csrf.service';
import { CsrfGuard } from '../../common/guards/csrf.guard';
import { PermissionGuard } from '../../common/guards/permission.guard';
import { SessionAuthGuard } from '../../common/guards/session-auth.guard';
import { AdminsModule } from '../admins/admins.module';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';
import { RolesModule } from '../roles/roles.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { AuthController } from './auth.controller';
import { AuthService } from './services/auth.service';
import { LoginAttemptLimiter } from './services/login-attempt-limiter';
import { PasswordService } from './services/password.service';
import { SessionService } from './services/session.service';

@Module({
  imports: [AdminsModule, AuditLogsModule, RolesModule, NotificationsModule],
  controllers: [AuthController],
  providers: [
    AuthService,
    LoginAttemptLimiter,
    PasswordService,
    SessionService,
    CsrfService,
    SessionAuthGuard,
    CsrfGuard,
    PermissionGuard,
  ],
  exports: [
    PasswordService,
    CsrfService,
    CsrfGuard,
    PermissionGuard,
    SessionAuthGuard,
    SessionService,
  ],
})
export class AuthModule {}

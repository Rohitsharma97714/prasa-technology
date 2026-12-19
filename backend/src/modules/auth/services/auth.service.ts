import { Injectable, Logger } from '@nestjs/common';

import { ApiException } from '../../../common/exceptions/api.exception';
import type { AuthenticatedContext } from '../../../common/types/auth.types';
import { PrismaService } from '../../../prisma/prisma.service';
import { AdminsService } from '../../admins/admins.service';
import { AuditLogsService } from '../../audit-logs/audit-logs.service';
import { PasswordService } from './password.service';
import { LoginAttemptLimiter } from './login-attempt-limiter';
import { PasswordPolicyError } from './password-policy';
import { SessionService } from './session.service';

interface LoginResult {
  token: string;
  expiresAt: Date;
  profile: {
    id: string;
    fullName: string;
    email: string;
    role: string;
    permissions: string[];
  };
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly admins: AdminsService,
    private readonly auditLogs: AuditLogsService,
    private readonly passwords: PasswordService,
    private readonly sessions: SessionService,
    private readonly attempts: LoginAttemptLimiter,
  ) {}

  async login(
    email: string,
    password: string,
    requestId: string,
  ): Promise<LoginResult> {
    const normalizedEmail = email.trim().toLowerCase();
    this.attempts.assertAllowed(normalizedEmail);

    const account = await this.admins.findForLogin(normalizedEmail);
    const passwordMatches = await this.passwords.verify(
      password,
      account?.passwordHash,
    );
    if (!account || !account.isActive || !passwordMatches) {
      this.attempts.recordFailure(normalizedEmail);
      await this.recordFailedLogin(requestId, Boolean(account));
      throw new ApiException(
        401,
        'INVALID_CREDENTIALS',
        'Invalid email or password',
      );
    }

    const profile = await this.admins.getIdentity(account.id);
    if (!profile) {
      this.attempts.recordFailure(normalizedEmail);
      await this.recordFailedLogin(requestId, true);
      throw new ApiException(
        401,
        'INVALID_CREDENTIALS',
        'Invalid email or password',
      );
    }

    const passwordHash = this.passwords.needsUpgrade(account.passwordHash)
      ? await this.passwords.hash(password)
      : undefined;
    let session: { token: string; expiresAt: Date } | undefined;
    let credentialsChanged = false;

    try {
      await this.prisma.$transaction(async (transaction) => {
        const updated = await transaction.admin.updateMany({
          where: {
            id: account.id,
            isActive: true,
            passwordHash: account.passwordHash,
          },
          data: {
            lastLoginAt: new Date(),
            ...(passwordHash ? { passwordHash } : {}),
          },
        });
        if (updated.count !== 1) {
          credentialsChanged = true;
          throw new ApiException(
            401,
            'INVALID_CREDENTIALS',
            'Invalid email or password',
          );
        }

        session = await this.sessions.create(account.id, transaction);
        await this.auditLogs.record(
          {
            adminId: account.id,
            action: 'ADMIN_LOGIN_SUCCEEDED',
            requestId,
          },
          transaction,
        );
      });
    } catch (error) {
      if (!credentialsChanged) {
        throw error;
      }

      this.attempts.recordFailure(normalizedEmail);
      await this.recordFailedLogin(requestId, true);
      throw new ApiException(
        401,
        'INVALID_CREDENTIALS',
        'Invalid email or password',
      );
    }

    this.attempts.clear(normalizedEmail);
    if (!session) {
      throw new Error('Session creation failed.');
    }

    return { ...session, profile };
  }

  async logout(
    context: AuthenticatedContext,
    requestId: string,
  ): Promise<void> {
    await this.prisma.$transaction(async (transaction) => {
      const result = await this.sessions.revoke(
        context.session.id,
        context.admin.id,
        transaction,
      );
      await this.auditLogs.record(
        {
          adminId: context.admin.id,
          action: 'ADMIN_LOGOUT',
          requestId,
          metadata: { revokedSessions: result },
        },
        transaction,
      );
    });
  }

  async updateProfile(
    context: AuthenticatedContext,
    fullName: string | undefined,
    requestId: string,
  ) {
    if (fullName === undefined) {
      return context.admin;
    }

    return this.admins.updateFullName(
      context.admin.id,
      fullName,
      requestId,
    );
  }

  async changePassword(
    context: AuthenticatedContext,
    currentPassword: string,
    newPassword: string,
    requestId: string,
  ): Promise<void> {
    const account = await this.admins.findForLogin(context.admin.email);
    const validCurrentPassword = await this.passwords.verify(
      currentPassword,
      account?.passwordHash,
    );
    if (!account || !account.isActive || !validCurrentPassword) {
      throw new ApiException(
        401,
        'INVALID_CREDENTIALS',
        'Current password is incorrect',
      );
    }

    let passwordHash: string;
    try {
      passwordHash = await this.passwords.hash(newPassword);
    } catch (error) {
      if (!(error instanceof PasswordPolicyError)) {
        throw error;
      }

      throw new ApiException(
        400,
        'VALIDATION_ERROR',
        error instanceof Error ? error.message : 'New password is invalid',
      );
    }

    await this.prisma.$transaction(async (transaction) => {
      const updated = await transaction.admin.updateMany({
        where: {
          id: context.admin.id,
          isActive: true,
          passwordHash: account.passwordHash,
        },
        data: { passwordHash },
      });
      if (updated.count !== 1) {
        throw new ApiException(
          401,
          'INVALID_CREDENTIALS',
          'Current password is incorrect',
        );
      }

      const revokedSessions = await this.sessions.revokeAll(
        context.admin.id,
        transaction,
      );
      await this.auditLogs.record(
        {
          adminId: context.admin.id,
          action: 'ADMIN_PASSWORD_CHANGED',
          requestId,
          metadata: { revokedSessions },
        },
        transaction,
      );
    });
  }

  async passwordResetUnavailable(requestId: string): Promise<never> {
    try {
      await this.auditLogs.record({
        action: 'PASSWORD_RESET_UNAVAILABLE_REQUEST',
        requestId,
      });
    } catch {
      this.logger.error('Password-reset-unavailable audit write failed.');
    }

    throw new ApiException(
      503,
      'PASSWORD_RESET_UNAVAILABLE',
      'Password reset is temporarily unavailable',
    );
  }

  private async recordFailedLogin(
    requestId: string,
    accountKnown: boolean,
  ): Promise<void> {
    try {
      await this.auditLogs.record({
        action: 'ADMIN_LOGIN_FAILED',
        requestId,
        metadata: { accountKnown },
      });
    } catch {
      this.logger.error('Failed-login audit write failed.');
    }
  }
}

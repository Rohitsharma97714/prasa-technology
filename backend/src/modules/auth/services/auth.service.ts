import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash, randomBytes } from 'node:crypto';

import { ApiException } from '../../../common/exceptions/api.exception';
import type { AuthenticatedContext } from '../../../common/types/auth.types';
import { PrismaService } from '../../../prisma/prisma.service';
import { AdminsService } from '../../admins/admins.service';
import { AuditLogsService } from '../../audit-logs/audit-logs.service';
import { PasswordService } from './password.service';
import { LoginAttemptLimiter } from './login-attempt-limiter';
import { PasswordPolicyError } from './password-policy';
import { SessionService } from './session.service';
import { EmailQueueService } from '../../notifications/email-queue.service';
import { SmtpService } from '../../notifications/smtp.service';
import {
  encryptSensitivePayload,
  validatePayloadEncryptionKey,
} from '../../notifications/sensitive-payload.crypto';
import { Prisma } from '../../../generated/prisma/client';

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

const RECOVERY_TRANSACTION_ATTEMPTS = 3;

async function runRecoveryTransaction<T>(
  prisma: PrismaService,
  operation: (transaction: Prisma.TransactionClient) => Promise<T>,
): Promise<T> {
  for (let attempt = 1; attempt <= RECOVERY_TRANSACTION_ATTEMPTS; attempt += 1) {
    try {
      return await prisma.$transaction(operation, {
        // Both recovery operations lock the administrator row before reading
        // or modifying tokens. A waiting operation must see committed changes.
        isolationLevel: 'ReadCommitted',
      });
    } catch (error) {
      const transactionConflict =
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2034';
      if (!transactionConflict || attempt === RECOVERY_TRANSACTION_ATTEMPTS) {
        throw error;
      }
    }
  }

  throw new Error('Recovery transaction retry limit was exceeded.');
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
    private readonly smtp: SmtpService,
    private readonly emailQueue: EmailQueueService,
    private readonly config: ConfigService,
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
            email: normalizedEmail,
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
    if (!account || account.id !== context.admin.id || !account.isActive || !validCurrentPassword) {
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
          email: context.admin.email,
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
      await transaction.passwordResetToken.updateMany({
        where: { adminId: context.admin.id, usedAt: null },
        data: { usedAt: new Date() },
      });
      await transaction.emailJob.updateMany({
        where: {
          adminId: context.admin.id,
          jobType: 'PASSWORD_RESET',
          status: { in: ['PENDING', 'PROCESSING'] },
        },
        data: {
          status: 'FAILED',
          lockedAt: null,
          lockedBy: null,
          lastError: 'Password changed',
          payload: Prisma.JsonNull,
        },
      });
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

  async forgotPassword(
    email: string,
    requestId: string,
  ): Promise<{ acknowledged: true }> {
    if (!this.smtp.passwordResetEnabled) {
      await this.passwordResetUnavailable(requestId);
    }

    const normalizedEmail = email.trim().toLowerCase();
    const account = await this.prisma.admin.findUnique({
      where: { email: normalizedEmail },
      select: { id: true, email: true, isActive: true },
    });

    if (account?.isActive) {
      const key = validatePayloadEncryptionKey(
        this.config.get<string>('RESET_TOKEN_PAYLOAD_ENCRYPTION_KEY'),
      );
      const rawToken = randomBytes(32).toString('base64url');
      const tokenHash = createHash('sha256').update(rawToken).digest('hex');
      const ttl = this.config.get<number>('PASSWORD_RESET_TOKEN_TTL_MINUTES') ?? 15;
      const expiresAt = new Date(Date.now() + ttl * 60_000);
      const frontendUrl = this.config.getOrThrow<string>('FRONTEND_URL');
      const resetUrl = `${frontendUrl.replace(/\/$/, '')}/reset-password?token=${encodeURIComponent(rawToken)}`;
      const encrypted = encryptSensitivePayload(
        key,
        resetUrl,
        `password-reset:${account.id}:${tokenHash}`,
      );

      await runRecoveryTransaction(this.prisma, async (transaction) => {
        await transaction.$queryRaw`SELECT id FROM admins WHERE id = ${account.id}::uuid FOR UPDATE`;
        const current = await transaction.admin.findFirst({
          where: { id: account.id, email: normalizedEmail, isActive: true },
          select: { id: true },
        });
        if (!current) return;
        const now = new Date();
        await transaction.passwordResetToken.updateMany({
          where: { adminId: account.id, usedAt: null, expiresAt: { gt: now } },
          data: { usedAt: now },
        });
        await transaction.passwordResetToken.create({
          data: {
            adminId: account.id,
            tokenHash,
            expiresAt,
          },
        });
        await this.emailQueue.enqueuePasswordReset(
          transaction,
          account.id,
          account.email,
          encrypted as unknown as Prisma.InputJsonValue,
          `password-reset:${account.id}:${tokenHash}`,
        );
        await this.auditLogs.record(
          {
            adminId: account.id,
            action: 'PASSWORD_RESET_REQUESTED',
            requestId,
            metadata: { expiresAt: expiresAt.toISOString() },
          },
          transaction,
        );
      });
    }

    return { acknowledged: true };
  }

  async resetPassword(
    token: string,
    newPassword: string,
    requestId: string,
  ): Promise<void> {
    if (!this.smtp.passwordResetEnabled) {
      await this.passwordResetUnavailable(requestId);
    }

    let passwordHash: string;
    try {
      passwordHash = await this.passwords.hash(newPassword);
    } catch (error) {
      if (error instanceof PasswordPolicyError) {
        throw new ApiException(
          400,
          'VALIDATION_ERROR',
          error instanceof Error ? error.message : 'New password is invalid',
        );
      }
      throw error;
    }

    const tokenHash = createHash('sha256').update(token).digest('hex');
    const now = new Date();
    const resetToken = await this.prisma.passwordResetToken.findFirst({
      where: {
        tokenHash,
        usedAt: null,
        expiresAt: { gt: now },
        admin: { isActive: true },
      },
      select: { id: true, adminId: true, admin: { select: { isActive: true } } },
    });
    if (!resetToken) {
      throw new ApiException(
        400,
        'INVALID_RESET_TOKEN',
        'Reset token is invalid or expired',
      );
    }

    await runRecoveryTransaction(this.prisma, async (transaction) => {
      await transaction.$queryRaw`SELECT id FROM admins WHERE id = ${resetToken.adminId}::uuid FOR UPDATE`;
      const account = await transaction.admin.findUnique({
        where: { id: resetToken.adminId },
        select: { id: true, isActive: true },
      });
      if (!account?.isActive) {
        throw new ApiException(
          400,
          'INVALID_RESET_TOKEN',
          'Reset token is invalid or expired',
        );
      }

      const consumedAt = new Date();
      const consumed = await transaction.passwordResetToken.updateMany({
        where: {
          id: resetToken.id,
          adminId: resetToken.adminId,
          tokenHash,
          usedAt: null,
          expiresAt: { gt: consumedAt },
        },
        data: { usedAt: consumedAt },
      });
      if (consumed.count !== 1) {
        throw new ApiException(
          400,
          'INVALID_RESET_TOKEN',
          'Reset token is invalid or expired',
        );
      }
      await transaction.admin.update({
        where: { id: account.id },
        data: { passwordHash },
      });
      await transaction.passwordResetToken.updateMany({
        where: { adminId: account.id, usedAt: null },
        data: { usedAt: consumedAt },
      });
      await this.sessions.revokeAll(account.id, transaction);
      await transaction.emailJob.updateMany({
        where: {
          adminId: account.id,
          jobType: 'PASSWORD_RESET',
          status: { in: ['PENDING', 'PROCESSING'] },
        },
        data: {
          status: 'FAILED',
          lockedAt: null,
          lockedBy: null,
          lastError: 'Reset superseded',
          payload: Prisma.JsonNull,
        },
      });
      await this.auditLogs.record(
        {
          adminId: account.id,
          action: 'ADMIN_PASSWORD_RESET_SUCCEEDED',
          requestId,
          metadata: { revokedSessions: true },
        },
        transaction,
      );
    });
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

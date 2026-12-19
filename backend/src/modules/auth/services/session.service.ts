import {
  createHash,
  randomBytes,
} from 'node:crypto';

import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { CookieOptions, Response } from 'express';
import { Prisma } from '../../../generated/prisma/client';

import {
  SESSION_ACTIVITY_UPDATE_INTERVAL_MS,
  SESSION_CLEANUP_INTERVAL_MS,
  SESSION_RETENTION_MS,
} from '../../../common/constants/auth.constants';
import type {
  AdminIdentity,
  AuthenticatedContext,
} from '../../../common/types/auth.types';
import { PrismaService } from '../../../prisma/prisma.service';
import { RolesService } from '../../roles/roles.service';

interface SessionRecord {
  id: string;
  adminId: string;
  tokenHash: string;
  createdAt: Date;
  expiresAt: Date;
  revokedAt: Date | null;
  lastSeenAt: Date | null;
}

@Injectable()
export class SessionService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(SessionService.name);
  private readonly cookieName: string;
  private readonly idleTimeoutMs: number;
  private readonly absoluteTimeoutMs: number;
  private readonly cookieOptions: CookieOptions;
  private cleanupTimer?: NodeJS.Timeout;

  constructor(
    private readonly prisma: PrismaService,
    private readonly roles: RolesService,
    config: ConfigService,
  ) {
    this.cookieName = config.getOrThrow<string>('SESSION_COOKIE_NAME');
    this.idleTimeoutMs =
      config.getOrThrow<number>('SESSION_IDLE_TIMEOUT_MINUTES') * 60_000;
    this.absoluteTimeoutMs =
      config.getOrThrow<number>('SESSION_ABSOLUTE_TIMEOUT_HOURS') *
      60 *
      60_000;
    this.cookieOptions = {
      httpOnly: true,
      secure: config.getOrThrow<string>('NODE_ENV') === 'production',
      sameSite: 'lax',
      path: '/',
    };
  }

  onModuleInit(): void {
    this.cleanupTimer = setInterval(() => {
      void this.cleanupExpiredSessions().catch(() => {
        this.logger.error('Expired session cleanup failed.');
      });
    }, SESSION_CLEANUP_INTERVAL_MS);
    this.cleanupTimer.unref();
  }

  onModuleDestroy(): void {
    if (this.cleanupTimer) {
      clearInterval(this.cleanupTimer);
    }
  }

  async create(
    adminId: string,
    transaction?: Prisma.TransactionClient,
  ): Promise<{ token: string; expiresAt: Date }> {
    const token = randomBytes(32).toString('base64url');
    const tokenHash = this.hashToken(token);
    const now = new Date();
    const expiresAt = new Date(now.getTime() + this.absoluteTimeoutMs);
    const client: Pick<Prisma.TransactionClient, 'session'> =
      transaction ?? this.prisma;

    await client.session.create({
      data: {
        adminId,
        tokenHash,
        expiresAt,
        lastSeenAt: now,
      },
      select: { id: true },
    });

    return { token, expiresAt };
  }

  async resolve(token: string): Promise<AuthenticatedContext | null> {
    if (!/^[A-Za-z0-9_-]{43}$/.test(token)) {
      return null;
    }

    const tokenHash = this.hashToken(token);
    const session = (await this.prisma.session.findUnique({
      where: { tokenHash },
      select: {
        id: true,
        adminId: true,
        tokenHash: true,
        createdAt: true,
        expiresAt: true,
        revokedAt: true,
        lastSeenAt: true,
      },
    })) as SessionRecord | null;

    if (!session) {
      return null;
    }

    const now = new Date();
    const absoluteExpiresAt =
      session.createdAt.getTime() + this.absoluteTimeoutMs;
    const lastActivityAt = session.lastSeenAt ?? session.createdAt;
    if (
      session.revokedAt ||
      session.expiresAt <= now ||
      absoluteExpiresAt <= now.getTime() ||
      now.getTime() - lastActivityAt.getTime() >= this.idleTimeoutMs
    ) {
      await this.revokeExpiredSession(session.id, now);
      return null;
    }

    const authorization = await this.roles.getAdminAuthorization(
      session.adminId,
    );
    if (!authorization?.isActive) {
      await this.revokeExpiredSession(session.id, now);
      return null;
    }

    if (
      now.getTime() - lastActivityAt.getTime() >=
      SESSION_ACTIVITY_UPDATE_INTERVAL_MS
    ) {
      const updated = await this.prisma.session.updateMany({
        where: {
          id: session.id,
          revokedAt: null,
          expiresAt: { gt: now },
        },
        data: { lastSeenAt: now },
      });
      if (updated.count !== 1) {
        return null;
      }
    }

    const admin: AdminIdentity = {
      id: authorization.id,
      fullName: authorization.fullName,
      email: authorization.email,
      role: authorization.role,
      permissions: authorization.permissions,
    };

    return {
      admin,
      session: { id: session.id, tokenHash: session.tokenHash },
    };
  }

  setCookie(response: Response, token: string, expiresAt: Date): void {
    response.cookie(this.cookieName, token, {
      ...this.cookieOptions,
      expires: expiresAt,
    });
  }

  clearCookie(response: Response): void {
    response.clearCookie(this.cookieName, this.cookieOptions);
  }

  getCookieName(): string {
    return this.cookieName;
  }

  async revoke(
    sessionId: string,
    adminId: string,
    transaction?: Prisma.TransactionClient,
  ): Promise<number> {
    const client: Pick<Prisma.TransactionClient, 'session'> =
      transaction ?? this.prisma;
    const result = await client.session.updateMany({
      where: { id: sessionId, adminId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    return result.count;
  }

  async revokeAll(
    adminId: string,
    transaction?: Prisma.TransactionClient,
  ): Promise<number> {
    const client: Pick<Prisma.TransactionClient, 'session'> =
      transaction ?? this.prisma;
    const result = await client.session.updateMany({
      where: { adminId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    return result.count;
  }

  async cleanupExpiredSessions(now = new Date()): Promise<number> {
    const retentionCutoff = new Date(now.getTime() - SESSION_RETENTION_MS);
    const result = await this.prisma.session.deleteMany({
      where: {
        OR: [
          { expiresAt: { lt: retentionCutoff } },
          { revokedAt: { lt: retentionCutoff } },
        ],
      },
    });
    return result.count;
  }

  hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  private revokeExpiredSession(sessionId: string, now: Date): Promise<unknown> {
    return this.prisma.session.updateMany({
      where: { id: sessionId, revokedAt: null },
      data: { revokedAt: now },
    });
  }
}

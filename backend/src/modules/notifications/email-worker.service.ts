import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';

import { Prisma } from '../../generated/prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { renderEnquiryEmail, renderPasswordResetEmail } from './email-templates';
import { SmtpService } from './smtp.service';
import {
  decryptSensitivePayload,
  EncryptedPayload,
  validatePayloadEncryptionKey,
} from './sensitive-payload.crypto';

export const EMAIL_WORKER_INTERVAL_MS = 30_000;
export const EMAIL_JOB_LEASE_MS = 10 * 60_000;

export function emailRetryDelayMs(attempt: number, jitter = 0): number {
  if (!Number.isInteger(attempt) || attempt < 1) return 30_000;
  return 30_000 * 2 ** Math.max(attempt - 1, 0) + Math.max(jitter, 0);
}

@Injectable()
export class EmailWorkerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(EmailWorkerService.name);
  private timer: NodeJS.Timeout | undefined;
  private running = false;

  constructor(
    private readonly prisma: PrismaService,
    private readonly smtp: SmtpService,
    private readonly config: ConfigService,
  ) {}

  onModuleInit(): void {
    if (
      this.config.get<string>('NODE_ENV') === 'test' ||
      !this.smtp.enabled
    ) {
      return;
    }
    const interval = Number(
      this.config.get('EMAIL_WORKER_INTERVAL_MS') ?? EMAIL_WORKER_INTERVAL_MS,
    );
    this.timer = setInterval(() => {
      if (this.running) return;
      this.running = true;
      void this.processBatch()
        .catch(() => this.logger.error('Email queue batch failed.'))
        .finally(() => {
          this.running = false;
        });
    }, Number.isFinite(interval) && interval >= 10_000 ? interval : EMAIL_WORKER_INTERVAL_MS);
    this.timer.unref();
  }

  onModuleDestroy(): void {
    if (this.timer) clearInterval(this.timer);
  }

  async processBatch(batchSize = 10): Promise<number> {
    const boundedSize = Math.min(Math.max(batchSize, 1), 25);
    const now = new Date();
    const retentionCutoff = new Date(now.getTime() - 7 * 24 * 60 * 60_000);
    await this.prisma.passwordResetToken.deleteMany({
      where: {
        OR: [
          { usedAt: { lt: retentionCutoff } },
          { usedAt: null, expiresAt: { lt: retentionCutoff } },
        ],
      },
    });
    const leaseCutoff = new Date(now.getTime() - EMAIL_JOB_LEASE_MS);
    const jobs = await this.prisma.emailJob.findMany({
      where: {
        OR: [
          { status: 'PENDING', nextAttemptAt: { lte: now }, attempts: { lt: 5 } },
          { status: 'PROCESSING', lockedAt: { lte: leaseCutoff }, attempts: { lt: 5 } },
        ],
      },
      select: { id: true },
      orderBy: [{ nextAttemptAt: 'asc' }, { createdAt: 'asc' }, { id: 'asc' }],
      take: boundedSize,
    });

    let sent = 0;
    for (const job of jobs) {
      if (await this.processOne(job.id, now)) sent += 1;
    }
    return sent;
  }

  async processOne(
    id: string,
    now = new Date(),
  ): Promise<'sent' | 'failed' | 'retried' | 'skipped'> {
    const leaseCutoff = new Date(now.getTime() - EMAIL_JOB_LEASE_MS);
    const claimOwner = randomUUID();
    const claimed = await this.prisma.$transaction(async (transaction) => {
      const job = await transaction.emailJob.findFirst({
        where: {
          id,
          OR: [
            { status: 'PENDING', nextAttemptAt: { lte: now } },
            { status: 'PROCESSING', lockedAt: { lte: leaseCutoff } },
          ],
        },
        select: { id: true, status: true, attempts: true, maxAttempts: true },
      });
      if (!job) return null;
      const updated = await transaction.emailJob.updateMany({
        where:
          job.status === 'PROCESSING'
            ? { id, status: 'PROCESSING', lockedAt: { lte: leaseCutoff } }
            : { id, status: 'PENDING', nextAttemptAt: { lte: now } },
        data: {
          status: 'PROCESSING',
          lockedAt: now,
          lockedBy: claimOwner,
          attempts: job.attempts < job.maxAttempts ? job.attempts + 1 : job.attempts,
        },
      });
      if (updated.count !== 1) return null;
      return {
        ...job,
        attempts: job.attempts < job.maxAttempts ? job.attempts + 1 : job.attempts,
        exhausted: job.attempts >= job.maxAttempts,
      };
    });
    if (!claimed) return 'skipped';
    if (claimed.exhausted) {
      await this.prisma.emailJob.updateMany({
        where: { id, status: 'PROCESSING', lockedBy: claimOwner },
        data: {
          status: 'FAILED',
          lockedAt: null,
          lockedBy: null,
          lastError: 'Maximum delivery attempts reached',
          payload: Prisma.JsonNull,
        },
      });
      return 'failed';
    }

    try {
      const job = await this.prisma.emailJob.findUnique({
        where: { id },
        include: {
          enquiry: true,
          admin: { select: { id: true, email: true, isActive: true } },
        },
      });
      if (!job) return 'skipped';

      if (job.jobType === 'ENQUIRY_NOTIFICATION') {
        if (!job.enquiry) throw new Error('Enquiry job has no enquiry.');
        const enquiry = job.enquiry;
        const message = renderEnquiryEmail({
          id: enquiry.id,
          fullName: enquiry.fullName,
          email: enquiry.email,
          phone: enquiry.phone,
          companyName: enquiry.companyName ?? '',
          serviceName: enquiry.serviceName,
          subject: enquiry.subject,
          message: enquiry.message,
          budget: enquiry.budget ?? '',
          source: enquiry.source,
          createdAt: enquiry.createdAt.toISOString(),
        });
        await this.smtp.send({ to: job.recipient, replyTo: enquiry.email, ...message });
      } else {
        if (!job.admin || !job.admin.isActive) {
          await this.prisma.emailJob.updateMany({
            where: { id, status: 'PROCESSING', lockedBy: claimOwner },
            data: { status: 'FAILED', lockedAt: null, lockedBy: null, lastError: 'Recipient unavailable', payload: Prisma.JsonNull },
          });
          return 'failed';
        }
        const payload = job.payload as unknown as EncryptedPayload | null;
        if (!payload) throw new Error('Reset email payload is missing.');
        const key = validatePayloadEncryptionKey(
          this.config.get<string>('RESET_TOKEN_PAYLOAD_ENCRYPTION_KEY'),
        );
        const resetUrl = decryptSensitivePayload(key, payload);
        const message = renderPasswordResetEmail(resetUrl);
        await this.smtp.send({ to: job.recipient, ...message });
      }

      const completed = await this.prisma.emailJob.updateMany({
        where: { id, status: 'PROCESSING', lockedBy: claimOwner },
        data: {
          status: 'SENT',
          lockedAt: null,
          lockedBy: null,
          sentAt: new Date(),
          lastError: null,
          payload: Prisma.JsonNull,
        },
      });
      return completed.count === 1 ? 'sent' : 'skipped';
    } catch (error) {
      const message = error instanceof Error ? error.message : 'SMTP delivery failed';
      const sanitized = message.replace(/[\r\n]/g, ' ').slice(0, 500);
      const retryable =
        !/(550|551|552|553|554)/.test(sanitized) &&
        claimed.attempts < claimed.maxAttempts;
      if (!retryable) {
        await this.prisma.emailJob.updateMany({
          where: { id, status: 'PROCESSING', lockedBy: claimOwner },
          data: { status: 'FAILED', lockedAt: null, lockedBy: null, lastError: sanitized, payload: Prisma.JsonNull },
        });
        return 'failed';
      }
      const jitter = Math.floor(Math.random() * 5_000);
      const baseDelay = emailRetryDelayMs(claimed.attempts, jitter);
      await this.prisma.emailJob.updateMany({
        where: { id, status: 'PROCESSING', lockedBy: claimOwner },
        data: {
          status: 'PENDING',
          lockedAt: null,
          lockedBy: null,
          nextAttemptAt: new Date(Date.now() + baseDelay),
          lastError: sanitized,
        },
      });
      return 'retried';
    }
  }
}

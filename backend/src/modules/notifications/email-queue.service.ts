import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { Prisma } from '../../generated/prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { SmtpService } from './smtp.service';

@Injectable()
export class EmailQueueService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly smtp: SmtpService,
    private readonly config: ConfigService,
  ) {}

  async enqueueEnquiry(
    transaction: Prisma.TransactionClient,
    enquiryId: string,
  ): Promise<void> {
    if (
      !this.smtp.enquiryEnabled ||
      !this.smtp.enquiryRecipient
    ) {
      return;
    }
    await transaction.emailJob.create({
      data: {
        enquiryId,
        jobType: 'ENQUIRY_NOTIFICATION',
        status: 'PENDING',
        recipient: this.smtp.enquiryRecipient,
        deduplicationKey: `enquiry-notification:${enquiryId}`,
        maxAttempts: 5,
        nextAttemptAt: new Date(),
      },
    });
  }

  async enqueuePasswordReset(
    transaction: Prisma.TransactionClient,
    adminId: string,
    recipient: string,
    encryptedPayload: Prisma.InputJsonValue,
    deduplicationKey: string,
  ): Promise<void> {
    if (!this.smtp.passwordResetEnabled) return;
    await transaction.emailJob.create({
      data: {
        adminId,
        jobType: 'PASSWORD_RESET',
        status: 'PENDING',
        recipient,
        payload: encryptedPayload,
        deduplicationKey,
        maxAttempts: 5,
        nextAttemptAt: new Date(),
      },
    });
  }
}

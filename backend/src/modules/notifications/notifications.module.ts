import { Module } from '@nestjs/common';

import { PrismaModule } from '../../prisma/prisma.module';
import { EmailQueueService } from './email-queue.service';
import { EmailWorkerService } from './email-worker.service';
import { SmtpService } from './smtp.service';

@Module({
  imports: [PrismaModule],
  providers: [SmtpService, EmailQueueService, EmailWorkerService],
  exports: [SmtpService, EmailQueueService],
})
export class NotificationsModule {}

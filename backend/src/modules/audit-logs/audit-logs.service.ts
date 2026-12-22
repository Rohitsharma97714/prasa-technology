import { Injectable } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client';

import { PrismaService } from '../../prisma/prisma.service';

export interface SecurityAuditEvent {
  adminId?: string;
  actorName?: string;
  action: string;
  requestId: string;
  metadata?: Record<string, string | number | boolean>;
  entityType?: string;
  entityId?: string;
}

@Injectable()
export class AuditLogsService {
  constructor(private readonly prisma: PrismaService) {}

  record(
    event: SecurityAuditEvent,
    transaction?: Prisma.TransactionClient,
  ): Promise<unknown> {
    const client: Pick<Prisma.TransactionClient, 'activityLog'> =
      transaction ?? this.prisma;

    return client.activityLog.create({
      data: {
        adminId: event.adminId,
        actorName: event.actorName,
        action: event.action,
        entityType: event.entityType ?? 'Admin',
        entityId: event.entityId ?? event.adminId,
        requestId: event.requestId,
        ...(event.metadata ? { metadata: event.metadata } : {}),
      },
    });
  }
}

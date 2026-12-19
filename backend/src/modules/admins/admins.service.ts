import { Injectable } from '@nestjs/common';

import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { RolesService } from '../roles/roles.service';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AdminsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly roles: RolesService,
    private readonly auditLogs: AuditLogsService,
  ) {}

  async findForLogin(email: string): Promise<{
    id: string;
    passwordHash: string;
    isActive: boolean;
  } | null> {
    return this.prisma.admin.findUnique({
      where: { email },
      select: { id: true, passwordHash: true, isActive: true },
    });
  }

  async getIdentity(adminId: string) {
    const authorization = await this.roles.getAdminAuthorization(adminId);
    if (!authorization || !authorization.isActive) {
      return null;
    }

    return {
      id: authorization.id,
      fullName: authorization.fullName,
      email: authorization.email,
      role: authorization.role,
      permissions: authorization.permissions,
    };
  }

  async updateFullName(
    adminId: string,
    fullName: string,
    requestId: string,
  ) {
    await this.prisma.$transaction(async (transaction) => {
      await transaction.admin.update({
        where: { id: adminId },
        data: { fullName },
      });
      await this.auditLogs.record(
        {
          adminId,
          action: 'ADMIN_PROFILE_UPDATED',
          requestId,
          metadata: { changedFields: 'fullName' },
        },
        transaction,
      );
    });

    const identity = await this.getIdentity(adminId);
    if (!identity) {
      throw new Error('Administrator is no longer active.');
    }

    return identity;
  }
}

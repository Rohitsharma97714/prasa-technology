import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client';

import { ApiException } from '../../common/exceptions/api.exception';
import type { AdminIdentity } from '../../common/types/auth.types';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { PrismaService } from '../../prisma/prisma.service';
import {
  resolveSettingKey,
  SETTING_REGISTRY,
  validateSettingValue,
} from './setting-registry';
import type { SettingKey } from './setting-registry';

@Injectable()
export class SettingsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditLogsService,
  ) {}

  async listPublic() {
    const keys = Object.keys(SETTING_REGISTRY).filter(
      (key) => SETTING_REGISTRY[key as SettingKey].public,
    );
    const settings = await this.prisma.websiteSetting.findMany({
      where: { key: { in: keys }, isPublic: true },
      select: { key: true, value: true },
      orderBy: { key: 'asc' },
    });
    return { data: Object.fromEntries(settings.map(({ key, value }) => [key, value])) };
  }

  async listAdmin() {
    const keys = Object.keys(SETTING_REGISTRY);
    const settings = await this.prisma.websiteSetting.findMany({
      where: { key: { in: keys } },
      select: { id: true, key: true, value: true, isPublic: true, description: true, updatedAt: true },
      orderBy: { key: 'asc' },
    });
    return { data: settings };
  }

  async getAdmin(rawKey: string) {
    const key = resolveSettingKey(rawKey);
    const setting = await this.prisma.websiteSetting.findUnique({
      where: { key },
      select: { key: true, value: true, isPublic: true, description: true, updatedAt: true },
    });
    if (!setting) throw new NotFoundException('Setting not found');
    return setting;
  }

  async update(
    rawKey: string,
    input: unknown,
    actor: AdminIdentity,
    requestId: string,
  ) {
    const key = resolveSettingKey(rawKey);
    const definition = SETTING_REGISTRY[key];
    if (definition.superAdminOnly && actor.role !== 'SUPER_ADMIN') {
      throw new ForbiddenException('This setting requires super administrator access');
    }
    const value = validateSettingValue(key, input);

    return this.prisma.$transaction(async (transaction) => {
      if (key === 'company_logo_media_id' && typeof value === 'string') {
        const rows = await transaction.$queryRaw<Array<{ media_type: string; visibility: string }>>`
          SELECT media_type::text, visibility::text
          FROM media
          WHERE id = ${value}::uuid
          FOR SHARE
        `;
        const media = rows[0];
        if (rows.length !== 1 || !media || media.media_type !== 'IMAGE' || media.visibility !== 'PUBLIC') {
          throw new ApiException(400, 'VALIDATION_ERROR', 'Company logo must reference a public image');
        }
      }
      const jsonValue: Prisma.InputJsonValue | typeof Prisma.JsonNull =
        value === null
          ? Prisma.JsonNull
          : (JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue);
      const updated = await transaction.websiteSetting.upsert({
        where: { key },
        create: {
          key,
          value: jsonValue,
          isPublic: definition.public,
          updatedBy: actor.id,
        },
        update: {
          value: jsonValue,
          isPublic: definition.public,
          updatedBy: actor.id,
        },
        select: { id: true, key: true, value: true, isPublic: true, description: true, updatedAt: true },
      });
      await this.audit.record(
        {
          adminId: actor.id,
          action: 'WEBSITE_SETTING_UPDATED',
          requestId,
          entityType: 'WebsiteSetting',
          entityId: updated.id,
          metadata: { key, valueType: definition.type },
        },
        transaction,
      );
      return updated;
    });
  }
}

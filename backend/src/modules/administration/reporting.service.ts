import { Injectable } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { ApiException } from '../../common/exceptions/api.exception';
import type { AdminIdentity } from '../../common/types/auth.types';
import { AuditQueryDto } from './administration.dto';
import { pageResult } from './administration.service';

const activitySelect = {
  id: true, adminId: true, actorName: true, action: true, entityType: true,
  entityId: true, requestId: true, createdAt: true,
} satisfies Prisma.ActivityLogSelect;

@Injectable()
export class ReportingService {
  constructor(private readonly prisma: PrismaService) {}

  async stats(actor: AdminIdentity) {
    const can = (permission: string) => actor.permissions.includes(permission);
    const result: Record<string, unknown> = {};
    if (can('services.read')) result.services = await this.prisma.service.groupBy({ by: ['status'], _count: { _all: true } });
    if (can('projects.read')) result.projects = await this.prisma.project.groupBy({ by: ['status'], _count: { _all: true } });
    if (can('blogs.read')) result.blogs = await this.prisma.blogPost.groupBy({ by: ['status'], _count: { _all: true } });
    if (can('enquiries.read')) {
      result.enquiries = await this.prisma.enquiry.groupBy({ by: ['status'], _count: { _all: true } });
      result.recentEnquiries = await this.prisma.enquiry.findMany({
        orderBy: [{ createdAt: 'desc' }, { id: 'asc' }], take: 5,
        select: { id: true, serviceName: true, status: true, createdAt: true },
      });
    }
    if (can('media.update') || can('media.upload')) result.media = await this.prisma.media.count();
    if (can('testimonials.manage')) result.testimonials = await this.prisma.testimonial.count();
    if (can('users.manage')) result.administrators = await this.prisma.admin.groupBy({ by: ['isActive'], _count: { _all: true } });
    return result;
  }

  async recentActivities(actor: AdminIdentity) {
    if (!actor.permissions.includes('audit-logs.read')) {
      // Do not expose security events, even to the administrator who triggered them.
      const entityTypes = [
        ...(actor.permissions.includes('services.read') ? ['Service'] : []),
        ...(actor.permissions.includes('projects.read') ? ['Project'] : []),
        ...(actor.permissions.includes('blogs.read') ? ['BlogPost'] : []),
      ];
      return this.prisma.activityLog.findMany({
        where: { adminId: actor.id, entityType: { in: entityTypes } },
        select: { id: true, action: true, entityType: true, entityId: true, createdAt: true },
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], take: 10,
      });
    }
    return this.prisma.activityLog.findMany({
      select: activitySelect, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], take: 10,
    });
  }

  async listAudit(query: AuditQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const from = query.fromDate ? new Date(query.fromDate) : undefined;
    const to = query.toDate ? new Date(query.toDate) : undefined;
    if ((from && !Number.isFinite(from.getTime())) || (to && !Number.isFinite(to.getTime())) || (from && to && from > to)) {
      throw new ApiException(400, 'VALIDATION_ERROR', 'Invalid audit date range');
    }
    const where: Prisma.ActivityLogWhereInput = {
      adminId: query.adminId, action: query.action, entityType: query.entityType,
      ...(from || to ? { createdAt: { gte: from, lte: to } } : {}),
    };
    const [data, total] = await this.prisma.$transaction([
      this.prisma.activityLog.findMany({ where, select: activitySelect,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], skip: (page - 1) * limit, take: limit }),
      this.prisma.activityLog.count({ where }),
    ]);
    return pageResult(data, total, page, limit);
  }

  async audit(id: string) {
    const activity = await this.prisma.activityLog.findUnique({ where: { id }, select: activitySelect });
    if (!activity) throw new ApiException(404, 'NOT_FOUND', 'Activity log was not found');
    return activity;
  }
}

import { ForbiddenException, Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { Prisma } from '../../generated/prisma/client';
import { ApiException } from '../../common/exceptions/api.exception';
import type { AdminIdentity } from '../../common/types/auth.types';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { EmailQueueService } from '../notifications/email-queue.service';
import { PrismaService } from '../../prisma/prisma.service';
import type { CreateEnquiryDto } from './dto/create-enquiry.dto';
import type { EnquiryListQueryDto } from './dto/enquiry-query.dto';
import type { UpdateEnquiryStatusDto } from './dto/update-enquiry-status.dto';
import type { CreateEnquiryNoteDto } from './dto/create-enquiry-note.dto';

const CONSENT_VERSION = 'privacy-v1';

export function isAllowedEnquiryTransition(
  current: 'NEW' | 'CONTACTED' | 'IN_PROGRESS' | 'CLOSED',
  next: 'NEW' | 'CONTACTED' | 'IN_PROGRESS' | 'CLOSED',
): boolean {
  if (current === next) return false;
  if (current === 'CLOSED') return next === 'NEW';
  return true;
}

const ADMIN_ENQUIRY_SELECT = {
  id: true,
  serviceId: true,
  serviceName: true,
  fullName: true,
  email: true,
  phone: true,
  companyName: true,
  subject: true,
  message: true,
  budget: true,
  privacyConsent: true,
  consentAt: true,
  consentVersion: true,
  status: true,
  source: true,
  createdAt: true,
  updatedAt: true,
  service: { select: { id: true, title: true, slug: true, status: true } },
  notes: {
    orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    select: {
      id: true,
      note: true,
      adminId: true,
      createdAt: true,
      updatedAt: true,
    },
  },
} satisfies Prisma.EnquirySelect;

@Injectable()
export class EnquiriesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditLogsService,
    private readonly emailQueue: EmailQueueService,
    private readonly config: ConfigService,
  ) {}

  async create(dto: CreateEnquiryDto): Promise<{ id: string }> {
    if (this.config.get<boolean>('ENQUIRIES_ENABLED') !== true) {
      throw new ServiceUnavailableException('Enquiry submission is temporarily unavailable');
    }
    if (!dto.privacyConsent) {
      throw new ApiException(400, 'VALIDATION_ERROR', 'Privacy consent is required');
    }
    if (!/^\+?[0-9]{7,15}$/.test(dto.phone)) {
      throw new ApiException(400, 'VALIDATION_ERROR', 'Phone number is invalid');
    }

    const service = await this.prisma.service.findFirst({
      where: {
        id: dto.serviceId,
        status: 'PUBLISHED',
        publishedAt: { lte: new Date() },
      },
      select: { id: true, title: true },
    });
    if (!service) {
      throw new ApiException(400, 'VALIDATION_ERROR', 'Selected service is not available');
    }

    const consentAt = new Date();
    try {
      return await this.prisma.$transaction(async (transaction) => {
        const enquiry = await transaction.enquiry.create({
          data: {
            serviceId: service.id,
            serviceName: service.title,
            fullName: dto.fullName,
            email: dto.email,
            phone: dto.phone,
            companyName: dto.companyName || null,
            subject: dto.subject,
            message: dto.message,
            budget: dto.budget || null,
            privacyConsent: true,
            consentAt,
            consentVersion: CONSENT_VERSION,
            status: 'NEW',
            source: dto.source,
          },
          select: { id: true },
        });
        await this.emailQueue.enqueueEnquiry(transaction, enquiry.id);
        return enquiry;
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        throw new ApiException(409, 'RESOURCE_CONFLICT', 'Enquiry could not be persisted');
      }
      throw error;
    }
  }

  async list(query: EnquiryListQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;
    const from = query.fromDate ? new Date(query.fromDate) : undefined;
    const to = query.toDate ? new Date(query.toDate) : undefined;
    if (from && to && from > to) {
      throw new ApiException(400, 'VALIDATION_ERROR', 'fromDate must precede toDate');
    }
    const where: Prisma.EnquiryWhereInput = {
      ...(query.status ? { status: query.status } : {}),
      ...(query.serviceId ? { serviceId: query.serviceId } : {}),
      ...(query.source ? { source: query.source } : {}),
      ...(query.search
        ? {
            OR: [
              { fullName: { contains: query.search, mode: 'insensitive' } },
              { email: { contains: query.search, mode: 'insensitive' } },
              { phone: { contains: query.search, mode: 'insensitive' } },
              { companyName: { contains: query.search, mode: 'insensitive' } },
              { subject: { contains: query.search, mode: 'insensitive' } },
            ],
          }
        : {}),
      ...(from || to
        ? { createdAt: { ...(from ? { gte: from } : {}), ...(to ? { lte: to } : {}) } }
        : {}),
    };
    const orderBy =
      query.sort === 'oldest'
        ? [{ createdAt: 'asc' as const }, { id: 'asc' as const }]
        : query.sort === 'status'
          ? [{ status: 'asc' as const }, { createdAt: 'desc' as const }, { id: 'asc' as const }]
          : [{ createdAt: 'desc' as const }, { id: 'desc' as const }];
    const [data, total] = await this.prisma.$transaction([
      this.prisma.enquiry.findMany({
        where,
        select: ADMIN_ENQUIRY_SELECT,
        orderBy,
        skip,
        take: limit,
      }),
      this.prisma.enquiry.count({ where }),
    ]);
    return {
      data,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async get(id: string) {
    const enquiry = await this.prisma.enquiry.findUnique({
      where: { id },
      select: ADMIN_ENQUIRY_SELECT,
    });
    if (!enquiry) throw new ApiException(404, 'RESOURCE_NOT_FOUND', 'Enquiry not found');
    return enquiry;
  }

  async updateStatus(
    id: string,
    dto: UpdateEnquiryStatusDto,
    actor: AdminIdentity,
    requestId: string,
  ) {
    const current = await this.prisma.enquiry.findUnique({
      where: { id },
      select: { id: true, status: true },
    });
    if (!current) throw new ApiException(404, 'RESOURCE_NOT_FOUND', 'Enquiry not found');
    if (!isAllowedEnquiryTransition(current.status, dto.status)) {
      throw new ApiException(409, 'INVALID_STATUS_TRANSITION', 'Enquiry status transition is not allowed');
    }
    try {
      return await this.prisma.$transaction(async (transaction) => {
        const updated = await transaction.enquiry.updateMany({
          where: { id, status: current.status },
          data: { status: dto.status },
        });
        if (updated.count !== 1) {
          throw new ApiException(409, 'RESOURCE_CONFLICT', 'Enquiry status changed before the update');
        }
        await this.audit.record(
          {
            adminId: actor.id,
            action: 'ENQUIRY_STATUS_UPDATED',
            requestId,
            entityType: 'Enquiry',
            entityId: id,
            metadata: { previousStatus: current.status, newStatus: dto.status },
          },
          transaction,
        );
        return transaction.enquiry.findUniqueOrThrow({
          where: { id },
          select: ADMIN_ENQUIRY_SELECT,
        });
      });
    } catch (error) {
      if (error instanceof ApiException) throw error;
      throw error;
    }
  }

  async addNote(
    id: string,
    dto: CreateEnquiryNoteDto,
    actor: AdminIdentity,
    requestId: string,
  ) {
    try {
      return await this.prisma.$transaction(async (transaction) => {
        await transaction.enquiry.findUniqueOrThrow({ where: { id }, select: { id: true } });
        const note = await transaction.enquiryNote.create({
          data: { enquiryId: id, adminId: actor.id, note: dto.note },
          select: { id: true, enquiryId: true, adminId: true, note: true, createdAt: true, updatedAt: true },
        });
        await this.audit.record(
          {
            adminId: actor.id,
            action: 'ENQUIRY_NOTE_CREATED',
            requestId,
            entityType: 'EnquiryNote',
            entityId: note.id,
            metadata: { enquiryId: id },
          },
          transaction,
        );
        return note;
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
        throw new ApiException(404, 'RESOURCE_NOT_FOUND', 'Enquiry not found');
      }
      throw error;
    }
  }

  async listNotes(id: string) {
    const enquiry = await this.prisma.enquiry.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!enquiry) throw new ApiException(404, 'RESOURCE_NOT_FOUND', 'Enquiry not found');
    return this.prisma.enquiryNote.findMany({
      where: { enquiryId: id },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
      select: { id: true, adminId: true, note: true, createdAt: true, updatedAt: true },
    });
  }

  async delete(
    id: string,
    actor: AdminIdentity,
    requestId: string,
  ) {
    if (!actor.permissions.includes('enquiries.delete')) {
      throw new ForbiddenException('Enquiry deletion permission is required');
    }
    const current = await this.prisma.enquiry.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!current) throw new ApiException(404, 'RESOURCE_NOT_FOUND', 'Enquiry not found');
    await this.prisma.$transaction(async (transaction) => {
      await transaction.emailJob.updateMany({
        where: { enquiryId: id, status: { in: ['PENDING', 'PROCESSING'] } },
        data: {
          status: 'FAILED',
          lockedAt: null,
          lockedBy: null,
          lastError: 'Superseded by enquiry deletion',
          payload: Prisma.JsonNull,
        },
      });
      await transaction.enquiry.delete({ where: { id } });
      await this.audit.record(
        {
          adminId: actor.id,
          action: 'ENQUIRY_DELETED',
          requestId,
          entityType: 'Enquiry',
          entityId: id,
        },
        transaction,
      );
    });
  }

}

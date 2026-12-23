import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client';

import { ApiException } from '../../common/exceptions/api.exception';
import type { AdminIdentity } from '../../common/types/auth.types';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { PrismaService } from '../../prisma/prisma.service';
import {
  hasReadableText,
  lockImageMedia,
  paginationMeta,
  sanitizePlainText,
  safeContentMediaSelect,
} from '../content/content.utils';
import type { TestimonialInputDto, UpdateTestimonialDto } from './dto/testimonial-input.dto';
import type { TestimonialQueryDto } from './dto/testimonial-query.dto';

const ADMIN_SELECT = {
  id: true,
  customerName: true,
  designation: true,
  companyName: true,
  testimonial: true,
  rating: true,
  avatarMediaId: true,
  isApproved: true,
  isVisible: true,
  displayOrder: true,
  createdBy: true,
  createdAt: true,
  updatedAt: true,
  avatarMedia: { select: safeContentMediaSelect() },
} satisfies Prisma.TestimonialSelect;

const PUBLIC_SELECT = {
  id: true,
  customerName: true,
  designation: true,
  companyName: true,
  testimonial: true,
  rating: true,
  displayOrder: true,
  createdAt: true,
  avatarMedia: { select: safeContentMediaSelect() },
} satisfies Prisma.TestimonialSelect;

@Injectable()
export class TestimonialsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditLogsService,
  ) {}

  async listPublic(query: TestimonialQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const where: Prisma.TestimonialWhereInput = {
      isApproved: true,
      isVisible: true,
    };
    const [records, total] = await this.prisma.$transaction([
      this.prisma.testimonial.findMany({
        where,
        select: PUBLIC_SELECT,
        orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }, { id: 'asc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.testimonial.count({ where }),
    ]);
    return {
      data: records.map((record) => ({
        ...record,
        avatarMedia:
          record.avatarMedia?.visibility === 'PUBLIC' && record.avatarMedia.mediaType === 'IMAGE'
            ? {
                id: record.avatarMedia.id,
                altText: record.avatarMedia.altText,
                caption: record.avatarMedia.caption,
                mimeType: record.avatarMedia.mimeType,
                mediaType: record.avatarMedia.mediaType,
              }
            : null,
      })),
      meta: paginationMeta(total, page, limit),
    };
  }

  async listAdmin(query: TestimonialQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const where: Prisma.TestimonialWhereInput = {
      ...(query.isApproved === undefined ? {} : { isApproved: query.isApproved }),
      ...(query.isVisible === undefined ? {} : { isVisible: query.isVisible }),
      ...(query.search
        ? {
            OR: [
              { customerName: { contains: query.search, mode: 'insensitive' } },
              { companyName: { contains: query.search, mode: 'insensitive' } },
              { designation: { contains: query.search, mode: 'insensitive' } },
              { testimonial: { contains: query.search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };
    const [data, total] = await this.prisma.$transaction([
      this.prisma.testimonial.findMany({
        where,
        select: ADMIN_SELECT,
        orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }, { id: 'asc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.testimonial.count({ where }),
    ]);
    return { data, meta: paginationMeta(total, page, limit) };
  }

  async getAdmin(id: string) {
    const record = await this.prisma.testimonial.findUnique({
      where: { id },
      select: ADMIN_SELECT,
    });
    if (!record) throw new NotFoundException('Testimonial not found');
    return record;
  }

  async create(dto: TestimonialInputDto, actor: AdminIdentity, requestId: string) {
    const data = this.createContentFields(dto);
    return this.prisma.$transaction(async (transaction) => {
      await lockImageMedia(transaction, [dto.avatarMediaId]);
      const created = await transaction.testimonial.create({
        data: {
          ...data,
          isApproved: false,
          isVisible: false,
          createdBy: actor.id,
        },
        select: ADMIN_SELECT,
      });
      await this.audit.record(
        {
          adminId: actor.id,
          action: 'TESTIMONIAL_CREATED',
          requestId,
          entityType: 'Testimonial',
          entityId: created.id,
          metadata: { isApproved: false, isVisible: false },
        },
        transaction,
      );
      return created;
    });
  }

  async update(id: string, dto: UpdateTestimonialDto, actor: AdminIdentity, requestId: string) {
    const data = this.contentFields(dto);
    try {
      return await this.prisma.$transaction(async (transaction) => {
        const locked = await transaction.$queryRaw<Array<{ id: string }>>`
          SELECT id::text
          FROM testimonials
          WHERE id = ${id}::uuid
          FOR UPDATE
        `;
        if (locked.length !== 1) throw new NotFoundException('Testimonial not found');
        const current = await transaction.testimonial.findUnique({
          where: { id },
          select: { isApproved: true, isVisible: true },
        });
        if (!current) throw new NotFoundException('Testimonial not found');
        if (dto.avatarMediaId !== undefined) {
          await lockImageMedia(
            transaction,
            [dto.avatarMediaId],
            current.isApproved && current.isVisible,
          );
        }
        const updated = await transaction.testimonial.update({
          where: { id },
          data,
          select: ADMIN_SELECT,
        });
        await this.audit.record(
          {
            adminId: actor.id,
            action: 'TESTIMONIAL_UPDATED',
            requestId,
            entityType: 'Testimonial',
            entityId: id,
            metadata: { contentUpdated: true },
          },
          transaction,
        );
        return updated;
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
        throw new NotFoundException('Testimonial not found');
      }
      throw error;
    }
  }

  async publish(id: string, actor: AdminIdentity, requestId: string) {
    return this.prisma.$transaction(async (transaction) => {
      const locked = await transaction.$queryRaw<Array<{ id: string }>>`
        SELECT id::text
        FROM testimonials
        WHERE id = ${id}::uuid
        FOR UPDATE
      `;
      if (locked.length !== 1) throw new NotFoundException('Testimonial not found');
      const current = await transaction.testimonial.findUnique({
        where: { id },
        select: { id: true, customerName: true, testimonial: true, avatarMediaId: true },
      });
      if (!current) throw new NotFoundException('Testimonial not found');
      if (!hasReadableText(current.customerName) || !hasReadableText(current.testimonial)) {
        throw new ApiException(400, 'VALIDATION_ERROR', 'Client name and testimonial content are required');
      }
      if (current.avatarMediaId) {
        await lockImageMedia(transaction, [current.avatarMediaId], true);
      }
      const updated = await transaction.testimonial.update({
        where: { id },
        data: { isApproved: true, isVisible: true },
        select: ADMIN_SELECT,
      });
      await this.audit.record(
        {
          adminId: actor.id,
          action: 'TESTIMONIAL_PUBLISHED',
          requestId,
          entityType: 'Testimonial',
          entityId: id,
          metadata: { isApproved: true, isVisible: true },
        },
        transaction,
      );
      return updated;
    });
  }

  async unpublish(id: string, actor: AdminIdentity, requestId: string) {
    try {
      return await this.prisma.$transaction(async (transaction) => {
        const updated = await transaction.testimonial.update({
          where: { id },
          data: { isVisible: false },
          select: ADMIN_SELECT,
        });
        await this.audit.record(
          {
            adminId: actor.id,
            action: 'TESTIMONIAL_UNPUBLISHED',
            requestId,
            entityType: 'Testimonial',
            entityId: id,
            metadata: { isVisible: false },
          },
          transaction,
        );
        return updated;
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
        throw new NotFoundException('Testimonial not found');
      }
      throw error;
    }
  }

  async delete(id: string, actor: AdminIdentity, requestId: string): Promise<void> {
    try {
      await this.prisma.$transaction(async (transaction) => {
        await transaction.testimonial.delete({ where: { id } });
        await this.audit.record(
          {
            adminId: actor.id,
            action: 'TESTIMONIAL_DELETED',
            requestId,
            entityType: 'Testimonial',
            entityId: id,
          },
          transaction,
        );
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
        throw new NotFoundException('Testimonial not found');
      }
      throw error;
    }
  }

  private createContentFields(
    dto: TestimonialInputDto,
  ): Prisma.TestimonialUncheckedCreateInput {
    const customerName = sanitizePlainText(dto.customerName);
    const testimonial = sanitizePlainText(dto.testimonial);
    if (!customerName || !testimonial) {
      throw new ApiException(400, 'VALIDATION_ERROR', 'Client name and testimonial content are required');
    }
    return {
      customerName,
      designation: this.optionalText(dto.designation),
      companyName: this.optionalText(dto.companyName),
      testimonial,
      rating: dto.rating ?? null,
      avatarMediaId: dto.avatarMediaId ?? null,
      displayOrder: dto.displayOrder ?? 0,
    };
  }

  private contentFields(
    dto: Partial<TestimonialInputDto>,
  ): Prisma.TestimonialUncheckedUpdateInput {
    const customerName =
      dto.customerName === undefined ? undefined : sanitizePlainText(dto.customerName);
    const testimonial =
      dto.testimonial === undefined ? undefined : sanitizePlainText(dto.testimonial);
    if (
      (customerName !== undefined && !customerName) ||
      (testimonial !== undefined && !testimonial)
    ) {
      throw new ApiException(400, 'VALIDATION_ERROR', 'Client name and testimonial content are required');
    }
    return {
      ...(customerName === undefined ? {} : { customerName }),
      ...(dto.designation === undefined ? {} : { designation: this.optionalText(dto.designation) }),
      ...(dto.companyName === undefined ? {} : { companyName: this.optionalText(dto.companyName) }),
      ...(testimonial === undefined ? {} : { testimonial }),
      ...(dto.rating === undefined ? {} : { rating: dto.rating }),
      ...(dto.avatarMediaId === undefined ? {} : { avatarMediaId: dto.avatarMediaId }),
      ...(dto.displayOrder === undefined ? {} : { displayOrder: dto.displayOrder }),
    };
  }

  private optionalText(value: string | null | undefined): string | null {
    if (value === undefined || value === null) return null;
    return sanitizePlainText(value) || null;
  }

}

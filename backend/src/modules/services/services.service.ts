import { ForbiddenException, Injectable } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client';

import type { AdminIdentity } from '../../common/types/auth.types';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { PrismaService } from '../../prisma/prisma.service';
import {
  hasReadableText,
  lockImageMedia,
  lockPublicImageMedia,
  invalidTransition,
  notFound,
  normalizeSlug,
  paginationMeta,
  paginationValues,
  publicMedia,
  resourceConflict,
  safeContentMediaSelect,
  sanitizePlainText,
  sanitizeRichText,
  throwContentDatabaseError,
  validationError,
} from '../content/content.utils';
import type { AdminContentListQueryDto, ContentListQueryDto } from '../content/dto/content-query.dto';
import type { ServiceInputDto } from './dto/service-input.dto';

const ADMIN_SERVICE_SELECT = {
  id: true,
  title: true,
  slug: true,
  shortDescription: true,
  description: true,
  featuredMediaId: true,
  features: true,
  benefits: true,
  processSteps: true,
  technologies: true,
  faqs: true,
  status: true,
  displayOrder: true,
  isFeatured: true,
  seoTitle: true,
  metaDescription: true,
  publishedAt: true,
  createdBy: true,
  updatedBy: true,
  createdAt: true,
  updatedAt: true,
  featuredMedia: { select: safeContentMediaSelect() },
} satisfies Prisma.ServiceSelect;

const PUBLIC_SERVICE_SELECT = {
  id: true,
  title: true,
  slug: true,
  shortDescription: true,
  description: true,
  features: true,
  benefits: true,
  processSteps: true,
  technologies: true,
  faqs: true,
  isFeatured: true,
  displayOrder: true,
  seoTitle: true,
  metaDescription: true,
  publishedAt: true,
  createdAt: true,
  updatedAt: true,
  featuredMedia: { select: safeContentMediaSelect() },
} satisfies Prisma.ServiceSelect;

function jsonValue(value: unknown): Prisma.InputJsonValue | typeof Prisma.DbNull {
  if (value === null) {
    return Prisma.DbNull;
  }

  return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;
}

@Injectable()
export class ServicesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditLogsService,
  ) {}

  async listPublic(query: ContentListQueryDto) {
    const { page, limit, skip } = paginationValues(query);
    const where: Prisma.ServiceWhereInput = {
      status: 'PUBLISHED',
      publishedAt: { lte: new Date() },
      ...(query.featured === undefined ? {} : { isFeatured: query.featured }),
      ...(query.search
        ? {
            OR: [
              { title: { contains: query.search, mode: 'insensitive' } },
              {
                shortDescription: {
                  contains: query.search,
                  mode: 'insensitive',
                },
              },
            ],
          }
        : {}),
    };
    const [records, total] = await this.prisma.$transaction([
      this.prisma.service.findMany({
        where,
        select: PUBLIC_SERVICE_SELECT,
        orderBy: [{ displayOrder: 'asc' }, { id: 'asc' }],
        skip,
        take: limit,
      }),
      this.prisma.service.count({ where }),
    ]);

    return {
      data: records.map((service) => ({
        ...service,
        featuredMedia: publicMedia(service.featuredMedia),
      })),
      meta: paginationMeta(total, page, limit),
    };
  }

  async getPublicBySlug(slug: string) {
    const service = await this.prisma.service.findFirst({
      where: { slug, status: 'PUBLISHED', publishedAt: { lte: new Date() } },
      select: PUBLIC_SERVICE_SELECT,
    });
    if (!service) {
      notFound();
    }

    return {
      ...service,
      featuredMedia: publicMedia(service.featuredMedia),
    };
  }

  async listAdmin(query: AdminContentListQueryDto) {
    const { page, limit, skip } = paginationValues(query);
    const where: Prisma.ServiceWhereInput = {
      ...(query.status ? { status: query.status } : {}),
      ...(query.featured === undefined ? {} : { isFeatured: query.featured }),
      ...(query.search
        ? {
            OR: [
              { title: { contains: query.search, mode: 'insensitive' } },
              {
                shortDescription: {
                  contains: query.search,
                  mode: 'insensitive',
                },
              },
            ],
          }
        : {}),
    };
    const [data, total] = await this.prisma.$transaction([
      this.prisma.service.findMany({
        where,
        select: ADMIN_SERVICE_SELECT,
        orderBy: this.orderBy(query.sort),
        skip,
        take: limit,
      }),
      this.prisma.service.count({ where }),
    ]);

    return { data, meta: paginationMeta(total, page, limit) };
  }

  async getAdminById(id: string) {
    const record = await this.prisma.service.findUnique({
      where: { id },
      select: ADMIN_SERVICE_SELECT,
    });
    if (!record) {
      notFound();
    }
    return record;
  }

  async create(dto: ServiceInputDto, actor: AdminIdentity, requestId: string) {
    const data: Prisma.ServiceUncheckedCreateInput = {
      title: this.plainRequired(dto.title, 'title'),
      slug: normalizeSlug(dto.slug, 180),
      shortDescription: this.plainRequired(dto.shortDescription, 'shortDescription'),
      description: this.richRequired(dto.description, 'description'),
      featuredMediaId: dto.featuredMediaId ?? null,
      features: dto.features === undefined ? Prisma.JsonNull : jsonValue(dto.features),
      benefits: dto.benefits === undefined ? Prisma.JsonNull : jsonValue(dto.benefits),
      processSteps:
        dto.processSteps === undefined ? Prisma.JsonNull : jsonValue(dto.processSteps),
      technologies: this.cleanStringArray(dto.technologies),
      faqs: dto.faqs === undefined ? Prisma.JsonNull : jsonValue(dto.faqs),
      status: 'DRAFT',
      isFeatured: dto.isFeatured ?? false,
      displayOrder: dto.displayOrder ?? 0,
      seoTitle: this.optionalPlain(dto.seoTitle),
      metaDescription: this.optionalPlain(dto.metaDescription),
      createdBy: actor.id,
      updatedBy: actor.id,
    };

    try {
      await this.validateMedia(this.prisma, dto.featuredMediaId);
      return await this.prisma.$transaction(async (transaction) => {
        await lockImageMedia(transaction, [dto.featuredMediaId]);
        const created = await transaction.service.create({
          data,
          select: ADMIN_SERVICE_SELECT,
        });
        await this.audit.record(
          {
            adminId: actor.id,
            action: 'SERVICE_CREATED',
            requestId,
            entityType: 'Service',
            entityId: created.id,
            metadata: { slug: created.slug },
          },
          transaction,
        );
        return created;
      });
    } catch (error) {
      throwContentDatabaseError(error);
    }
  }

  async update(
    id: string,
    dto: Partial<ServiceInputDto>,
    actor: AdminIdentity,
    requestId: string,
  ) {
    try {
      return await this.prisma.$transaction(async (transaction) => {
        await transaction.$queryRaw`
          SELECT id FROM services WHERE id = ${id}::uuid FOR UPDATE
        `;
        const current = await transaction.service.findUnique({
          where: { id },
          select: ADMIN_SERVICE_SELECT,
        });
        if (!current) notFound();
        this.assertEditable(current.status, actor);
        if (current.status === 'PUBLISHED' && dto.slug !== undefined) {
          const newSlug = normalizeSlug(dto.slug, 180);
          if (newSlug !== current.slug) {
            resourceConflict(
              'Changing a published slug requires redirect management',
            );
          }
        }

        const data: Prisma.ServiceUncheckedUpdateInput = {
          ...(dto.title === undefined
            ? {}
            : { title: this.plainRequired(dto.title, 'title') }),
          ...(dto.slug === undefined
            ? {}
            : { slug: normalizeSlug(dto.slug, 180) }),
          ...(dto.shortDescription === undefined
            ? {}
            : {
                shortDescription: this.plainRequired(
                  dto.shortDescription,
                  'shortDescription',
                ),
              }),
          ...(dto.description === undefined
            ? {}
            : { description: this.richRequired(dto.description, 'description') }),
          ...(dto.featuredMediaId === undefined
            ? {}
            : { featuredMediaId: dto.featuredMediaId }),
          ...(dto.features === undefined ? {} : { features: jsonValue(dto.features) }),
          ...(dto.benefits === undefined ? {} : { benefits: jsonValue(dto.benefits) }),
          ...(dto.processSteps === undefined
            ? {}
            : { processSteps: jsonValue(dto.processSteps) }),
          ...(dto.technologies === undefined
            ? {}
            : { technologies: this.cleanStringArray(dto.technologies) }),
          ...(dto.faqs === undefined ? {} : { faqs: jsonValue(dto.faqs) }),
          ...(dto.isFeatured === undefined ? {} : { isFeatured: dto.isFeatured }),
          ...(dto.displayOrder === undefined ? {} : { displayOrder: dto.displayOrder }),
          ...(dto.seoTitle === undefined
            ? {}
            : { seoTitle: this.optionalPlain(dto.seoTitle) }),
          ...(dto.metaDescription === undefined
            ? {}
            : { metaDescription: this.optionalPlain(dto.metaDescription) }),
          updatedBy: actor.id,
        };

        await this.validateMedia(
          transaction,
          dto.featuredMediaId,
          current.status === 'PUBLISHED',
        );
        await lockImageMedia(transaction, [
          dto.featuredMediaId === undefined
            ? current.featuredMediaId
            : dto.featuredMediaId,
        ], current.status === 'PUBLISHED');
        const update = await transaction.service.updateMany({
          where: {
            id,
            status: current.status,
          },
          data,
        });
        if (update.count !== 1) {
          resourceConflict('Service status changed before the update');
        }
        const updated = await transaction.service.findUniqueOrThrow({
          where: { id },
          select: ADMIN_SERVICE_SELECT,
        });
        await this.audit.record(
          {
            adminId: actor.id,
            action: 'SERVICE_UPDATED',
            requestId,
            entityType: 'Service',
            entityId: id,
            metadata: { slug: updated.slug },
          },
          transaction,
        );
        return updated;
      });
    } catch (error) {
      throwContentDatabaseError(error);
    }
  }

  async delete(id: string, actor: AdminIdentity, requestId: string) {
    await this.getAdminById(id);
    try {
      await this.prisma.$transaction(async (transaction) => {
        await transaction.service.delete({ where: { id } });
        await this.audit.record(
          {
            adminId: actor.id,
            action: 'SERVICE_DELETED',
            requestId,
            entityType: 'Service',
            entityId: id,
          },
          transaction,
        );
      });
    } catch (error) {
      throwContentDatabaseError(error);
    }
  }

  async publish(id: string, actor: AdminIdentity, requestId: string) {
    try {
      return await this.prisma.$transaction(async (transaction) => {
        await transaction.$queryRaw`
          SELECT id FROM services WHERE id = ${id}::uuid FOR UPDATE
        `;
        const current = await transaction.service.findUnique({
          where: { id },
          select: ADMIN_SERVICE_SELECT,
        });
        if (!current) notFound();
        if (current.status !== 'DRAFT') {
          invalidTransition('Only draft services can be published');
        }
        this.assertPublishable(current);
        await lockPublicImageMedia(transaction, [current.featuredMediaId]);
        await this.validateMedia(transaction, current.featuredMediaId, true);
        const result = await transaction.service.updateMany({
          where: { id, status: 'DRAFT' },
          data: { status: 'PUBLISHED', publishedAt: new Date(), updatedBy: actor.id },
        });
        if (result.count !== 1) {
          invalidTransition('Service status changed before publication');
        }
        const published = await transaction.service.findUniqueOrThrow({
          where: { id },
          select: ADMIN_SERVICE_SELECT,
        });
        await this.audit.record(
          {
            adminId: actor.id,
            action: 'SERVICE_PUBLISHED',
            requestId,
            entityType: 'Service',
            entityId: id,
            metadata: { slug: published.slug },
          },
          transaction,
        );
        return published;
      });
    } catch (error) {
      throwContentDatabaseError(error);
    }
  }

  async unpublish(id: string, actor: AdminIdentity, requestId: string) {
    await this.getAdminById(id);
    try {
      return await this.prisma.$transaction(async (transaction) => {
        const result = await transaction.service.updateMany({
          where: { id, status: 'PUBLISHED' },
          data: { status: 'DRAFT', publishedAt: null, updatedBy: actor.id },
        });
        if (result.count !== 1) {
          invalidTransition('Only published services can be unpublished');
        }
        const updated = await transaction.service.findUniqueOrThrow({
          where: { id },
          select: ADMIN_SERVICE_SELECT,
        });
        await this.audit.record(
          {
            adminId: actor.id,
            action: 'SERVICE_UNPUBLISHED',
            requestId,
            entityType: 'Service',
            entityId: id,
          },
          transaction,
        );
        return updated;
      });
    } catch (error) {
      throwContentDatabaseError(error);
    }
  }

  private orderBy(sort?: string): Prisma.ServiceOrderByWithRelationInput[] {
    switch (sort) {
      case 'oldest':
        return [{ createdAt: 'asc' }, { id: 'asc' }];
      case 'title':
        return [{ title: 'asc' }, { id: 'asc' }];
      case 'displayOrder':
        return [{ displayOrder: 'asc' }, { id: 'asc' }];
      default:
        return [{ createdAt: 'desc' }, { id: 'desc' }];
    }
  }

  private assertEditable(status: string, actor: AdminIdentity): void {
    if (status !== 'DRAFT' && !actor.permissions.includes('services.publish')) {
      throw new ForbiddenException(
        'Published or archived services require publishing permission to edit',
      );
    }
  }

  private assertPublishable(service: {
    title: string;
    shortDescription: string;
    description: string;
  }): void {
    if (
      !hasReadableText(service.title) ||
      !hasReadableText(service.shortDescription) ||
      !hasReadableText(service.description)
    ) {
      validationError(
        'Title, short description, and description are required to publish',
      );
    }
  }

  private async validateMedia(
    client: PrismaService | Prisma.TransactionClient,
    mediaId?: string | null,
    requirePublic = false,
  ): Promise<void> {
    if (!mediaId) return;
    const media = await client.media.findUnique({
      where: { id: mediaId },
      select: { mediaType: true, visibility: true },
    });
    if (
      !media ||
      media.mediaType !== 'IMAGE' ||
      (requirePublic && media.visibility !== 'PUBLIC')
    ) {
      validationError(
        'Featured media must reference an existing public image before publication',
      );
    }
  }

  private plainRequired(value: string, field: string): string {
    const clean = sanitizePlainText(value);
    if (!clean) {
      validationError(`${field} cannot be empty`);
    }
    return clean;
  }

  private richRequired(value: string, field: string): string {
    const clean = sanitizeRichText(value);
    if (!hasReadableText(clean)) {
      validationError(`${field} cannot be empty`);
    }
    return clean;
  }

  private optionalPlain(value: string | null | undefined): string | null | undefined {
    if (value === null || value === undefined) return value;
    const clean = sanitizePlainText(value);
    return clean || null;
  }

  private cleanStringArray(values?: string[] | null): string[] {
    return (values ?? []).map((value) => sanitizePlainText(value)).filter(Boolean);
  }
}

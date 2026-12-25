import { randomUUID } from 'node:crypto';
import type { Readable } from 'node:stream';

import {
  ForbiddenException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Prisma } from '../../generated/prisma/client';

import type { AdminIdentity } from '../../common/types/auth.types';
import { ApiException } from '../../common/exceptions/api.exception';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { PrismaService } from '../../prisma/prisma.service';
import { MEDIA_STORAGE } from './storage/media-storage';
import type { MediaStorage } from './storage/media-storage';
import { validateAndReencodeImage } from './media-validation';
import type {
  MediaQueryDto,
  PublicMediaQueryDto,
  UpdateMediaDto,
} from './dto/media-query.dto';

const ADMIN_MEDIA_SELECT = {
  id: true,
  originalName: true,
  storageKey: true,
  mimeType: true,
  mediaType: true,
  visibility: true,
  sizeBytes: true,
  width: true,
  height: true,
  altText: true,
  caption: true,
  uploadedBy: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.MediaSelect;

const PUBLIC_MEDIA_SELECT = {
  id: true,
  mimeType: true,
  sizeBytes: true,
  width: true,
  height: true,
  altText: true,
  caption: true,
  mediaType: true,
} satisfies Prisma.MediaSelect;

const CONTENT_MEDIA_URL = (id: string) => `/api/v1/media/${id}/content`;

@Injectable()
export class MediaService {
  private readonly logger = new Logger(MediaService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditLogsService,
    @Inject(MEDIA_STORAGE) private readonly storage: MediaStorage,
    private readonly config: ConfigService,
  ) {}

  async listAdmin(query: MediaQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const where: Prisma.MediaWhereInput = {
      ...(query.mediaType ? { mediaType: query.mediaType } : {}),
      ...(query.visibility ? { visibility: query.visibility } : {}),
      ...(query.search
        ? {
            OR: [
              { originalName: { contains: query.search, mode: 'insensitive' } },
              { altText: { contains: query.search, mode: 'insensitive' } },
              { caption: { contains: query.search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };
    const [records, total] = await this.prisma.$transaction([
      this.prisma.media.findMany({
        where,
        select: ADMIN_MEDIA_SELECT,
        orderBy: this.orderBy(query.sort),
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.media.count({ where }),
    ]);
    return {
      data: records.map((record) => this.adminProjection(record)),
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async getAdmin(id: string) {
    const record = await this.prisma.media.findUnique({
      where: { id },
      select: ADMIN_MEDIA_SELECT,
    });
    if (!record) throw new NotFoundException('Media not found');
    return this.adminProjection(record);
  }

  async listPublic(query: PublicMediaQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const where: Prisma.MediaWhereInput = {
      visibility: 'PUBLIC',
      mediaType: 'IMAGE',
      ...(query.search
        ? {
            OR: [
              { altText: { contains: query.search, mode: 'insensitive' } },
              { caption: { contains: query.search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };
    const [records, total] = await this.prisma.$transaction([
      this.prisma.media.findMany({
        where,
        select: PUBLIC_MEDIA_SELECT,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.media.count({ where }),
    ]);
    return {
      data: records.map((record) => this.publicProjection(record)),
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async getPublic(id: string) {
    const record = await this.prisma.media.findFirst({
      where: { id, visibility: 'PUBLIC', mediaType: 'IMAGE' },
      select: PUBLIC_MEDIA_SELECT,
    });
    if (!record) throw new NotFoundException('Media not found');
    return this.publicProjection(record);
  }

  async upload(
    file: { originalname: string; mimetype: string; buffer: Buffer; size: number },
    metadata: { altText?: string | null; caption?: string | null; visibility?: string },
    actor: AdminIdentity,
    requestId: string,
  ) {
    if (!file?.buffer) {
      throw new ApiException(400, 'VALIDATION_ERROR', 'A file is required');
    }
    const image = await validateAndReencodeImage(file, {
      maxBytes: this.config.get<number>('MEDIA_MAX_UPLOAD_BYTES'),
      maxPixels: this.config.get<number>('MEDIA_MAX_IMAGE_PIXELS'),
    });
    const visibility = metadata.visibility ?? 'PRIVATE';
    if (visibility !== 'PUBLIC' && visibility !== 'PRIVATE') {
      throw new ApiException(400, 'VALIDATION_ERROR', 'Media visibility is invalid');
    }
    if (visibility === 'PUBLIC' && !actor.permissions.includes('media.delete')) {
      throw new ForbiddenException('Changing media visibility requires media deletion permission');
    }
    const key = `${randomUUID()}.${image.storageExtension}`;
    await this.storage.store(key, image.contents);

    try {
      return await this.prisma.$transaction(async (transaction) => {
        const created = await transaction.media.create({
          data: {
            originalName: image.originalName,
            storageKey: key,
            storageProvider: this.storage.provider,
            mimeType: image.mimeType,
            mediaType: 'IMAGE',
            visibility,
            sizeBytes: BigInt(image.sizeBytes),
            width: image.width,
            height: image.height,
            altText: this.optionalText(metadata.altText, 'altText'),
            caption: this.optionalText(metadata.caption, 'caption'),
            uploadedBy: actor.id,
          },
          select: ADMIN_MEDIA_SELECT,
        });
        await this.audit.record(
          {
            adminId: actor.id,
            action: 'MEDIA_UPLOADED',
            requestId,
            entityType: 'Media',
            entityId: created.id,
            metadata: { mediaType: 'IMAGE', visibility },
          },
          transaction,
        );
        return this.adminProjection(created);
      });
    } catch (error) {
      try {
        await this.storage.delete(key);
      } catch {
        this.logger.error('Upload rollback left an orphan media object requiring reconciliation.');
        throw new ServiceUnavailableException('Upload failed; storage reconciliation is required');
      }
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ApiException(409, 'RESOURCE_CONFLICT', 'Media could not be persisted');
      }
      throw error;
    }
  }

  async update(id: string, dto: UpdateMediaDto, actor: AdminIdentity, requestId: string) {
    // A visibility field is an authorization-sensitive operation, even if the
    // requested value happens to match the current value.
    if (dto.visibility !== undefined && !actor.permissions.includes('media.delete')) {
      throw new ForbiddenException('Changing media visibility requires media deletion permission');
    }
    try {
      return await this.prisma.$transaction(async (transaction) => {
        await transaction.$queryRaw<Array<{ id: string }>>`
          SELECT id FROM media WHERE id = ${id}::uuid FOR UPDATE
        `;
        const current = await transaction.media.findUnique({
          where: { id },
          select: { id: true, visibility: true },
        });
        if (!current) throw new NotFoundException('Media not found');
        if (dto.visibility === 'PRIVATE') {
          await this.assertNoPublicReferences(transaction, id);
        }
        const updated = await transaction.media.update({
          where: { id },
          data: {
            ...(dto.altText === undefined
              ? {}
              : { altText: this.optionalText(dto.altText, 'altText') }),
            ...(dto.caption === undefined
              ? {}
              : { caption: this.optionalText(dto.caption, 'caption') }),
            ...(dto.visibility === undefined ? {} : { visibility: dto.visibility }),
          },
          select: ADMIN_MEDIA_SELECT,
        });
        await this.audit.record(
          {
            adminId: actor.id,
            action:
              dto.visibility !== undefined && dto.visibility !== current.visibility
                ? 'MEDIA_VISIBILITY_CHANGED'
                : 'MEDIA_METADATA_UPDATED',
            requestId,
            entityType: 'Media',
            entityId: id,
            metadata: {
              ...(dto.visibility !== undefined ? { visibility: dto.visibility } : {}),
              changedAltText: dto.altText !== undefined,
              changedCaption: dto.caption !== undefined,
            },
          },
          transaction,
        );
        return this.adminProjection(updated);
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
        throw new NotFoundException('Media not found');
      }
      throw error;
    }
  }

  async delete(id: string, actor: AdminIdentity, requestId: string): Promise<void> {
    let storageKey: string | undefined;
    try {
      await this.prisma.$transaction(async (transaction) => {
        // Acquire the same exclusive lock used for visibility changes before
        // checking references, including the JSON-backed company logo.
        await transaction.$queryRaw<Array<{ id: string }>>`
          SELECT id FROM media WHERE id = ${id}::uuid FOR UPDATE
        `;
        const current = await transaction.media.findUnique({
          where: { id },
          select: { id: true, storageKey: true, storageProvider: true },
        });
        if (!current) throw new NotFoundException('Media not found');
        this.assertStorageProvider(current.storageProvider);
        await this.assertUnreferenced(transaction, id);
        storageKey = current.storageKey;
        await transaction.media.delete({ where: { id } });
        await this.audit.record(
          {
            adminId: actor.id,
            action: 'MEDIA_DELETED',
            requestId,
            entityType: 'Media',
            entityId: id,
          },
          transaction,
        );
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2003') {
        throw new ApiException(409, 'RESOURCE_CONFLICT', 'Referenced media cannot be deleted');
      }
      throw error;
    }

    if (!storageKey) throw new Error('Media deletion completed without a storage key.');
    if (await this.storage.exists(storageKey)) {
      try {
        await this.storage.delete(storageKey);
      } catch {
        this.logger.error('Media record was deleted but storage cleanup failed; orphan requires reconciliation.');
        throw new ServiceUnavailableException('Media was removed; storage cleanup requires reconciliation');
      }
    }
  }

  async openPublicContent(id: string) {
    const record = await this.prisma.media.findFirst({
      where: { id, visibility: 'PUBLIC', mediaType: 'IMAGE' },
      select: { storageKey: true, storageProvider: true, mimeType: true, sizeBytes: true, id: true },
    });
    if (!record) {
      throw new NotFoundException('Media not found');
    }
    this.assertStorageProvider(record.storageProvider);
    let stream: Readable;
    try {
      if (!(await this.storage.exists(record.storageKey))) {
        throw new NotFoundException('Media not found');
      }
      stream = await this.storage.read(record.storageKey);
    } catch (error) {
      if (isMissingFile(error)) throw new NotFoundException('Media not found');
      throw error;
    }
    return {
      stream,
      id: record.id,
      mimeType: record.mimeType,
      sizeBytes: record.sizeBytes.toString(),
    };
  }

  async openAdminContent(id: string) {
    const record = await this.prisma.media.findUnique({
      where: { id },
      select: { storageKey: true, storageProvider: true, mimeType: true, sizeBytes: true, id: true },
    });
    if (!record) {
      throw new NotFoundException('Media not found');
    }
    this.assertStorageProvider(record.storageProvider);
    let stream: Readable;
    try {
      if (!(await this.storage.exists(record.storageKey))) {
        throw new NotFoundException('Media not found');
      }
      stream = await this.storage.read(record.storageKey);
    } catch (error) {
      if (isMissingFile(error)) throw new NotFoundException('Media not found');
      throw error;
    }
    return {
      stream,
      id: record.id,
      mimeType: record.mimeType,
      sizeBytes: record.sizeBytes.toString(),
    };
  }

  // A provider switch is not a migration. Never delete or read a key through
  // a different provider from the one recorded in PostgreSQL.
  private assertStorageProvider(provider: string): void {
    if (provider !== this.storage.provider) {
      throw new ServiceUnavailableException('Media storage migration is required');
    }
  }

  private async assertUnreferenced(
    transaction: Prisma.TransactionClient,
    id: string,
  ): Promise<void> {
    const admins = await transaction.admin.count({ where: { avatarMediaId: id } });
    const services = await transaction.service.count({ where: { featuredMediaId: id } });
    const projects = await transaction.project.count({ where: { featuredMediaId: id } });
    const galleries = await transaction.projectImage.count({ where: { mediaId: id } });
    const blogs = await transaction.blogPost.count({ where: { featuredMediaId: id } });
    const testimonials = await transaction.testimonial.count({ where: { avatarMediaId: id } });
    const logo = await transaction.websiteSetting.findUnique({
      where: { key: 'company_logo_media_id' },
      select: { value: true },
    });
    const logoReferenced =
      typeof logo?.value === 'string' && logo.value.toLowerCase() === id.toLowerCase();
    if (admins + services + projects + galleries + blogs + testimonials > 0 || logoReferenced) {
      throw new ApiException(409, 'RESOURCE_CONFLICT', 'Referenced media cannot be deleted');
    }
  }

  private async assertNoPublicReferences(
    client: Prisma.TransactionClient,
    id: string,
  ): Promise<void> {
    const services = await client.service.count({
      where: { featuredMediaId: id, status: 'PUBLISHED' },
    });
    const projects = await client.project.count({
      where: {
        status: 'PUBLISHED',
        OR: [{ featuredMediaId: id }, { images: { some: { mediaId: id } } }],
      },
    });
    const blogs = await client.blogPost.count({
      where: { featuredMediaId: id, status: 'PUBLISHED' },
    });
    const testimonials = await client.testimonial.count({
      where: { avatarMediaId: id, isApproved: true, isVisible: true },
    });
    const logo = await client.websiteSetting.findUnique({
      where: { key: 'company_logo_media_id' },
      select: { value: true, isPublic: true },
    });
    const publicLogo =
      logo?.isPublic && typeof logo.value === 'string' &&
      logo.value.toLowerCase() === id.toLowerCase();
    if (services + projects + blogs + testimonials > 0 || publicLogo) {
      throw new ApiException(409, 'RESOURCE_CONFLICT', 'Media used by public content cannot be made private');
    }
  }

  private optionalText(value: string | null | undefined, field: string): string | null {
    if (value === undefined || value === null) return null;
    const clean = Array.from(value, (character) => {
      const code = character.codePointAt(0)!;
      return code <= 0x1f || code === 0x7f ? ' ' : character;
    })
      .join('')
      .replace(/<[^>]*>/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (clean.length > 250) {
      throw new ApiException(400, 'VALIDATION_ERROR', `${field} is too long`);
    }
    return clean || null;
  }

  private orderBy(sort?: string): Prisma.MediaOrderByWithRelationInput[] {
    switch (sort) {
      case 'oldest':
        return [{ createdAt: 'asc' }, { id: 'asc' }];
      case 'name':
        return [{ originalName: 'asc' }, { id: 'asc' }];
      case 'size':
        return [{ sizeBytes: 'desc' }, { id: 'desc' }];
      default:
        return [{ createdAt: 'desc' }, { id: 'desc' }];
    }
  }

  private adminProjection(record: Prisma.MediaGetPayload<{ select: typeof ADMIN_MEDIA_SELECT }>) {
    const { storageKey: _storageKey, ...safeRecord } = record;
    return {
      ...safeRecord,
      sizeBytes: record.sizeBytes.toString(),
      contentUrl: `/api/v1/admin/media/${record.id}/content`,
    };
  }

  private publicProjection(record: Prisma.MediaGetPayload<{ select: typeof PUBLIC_MEDIA_SELECT }>) {
    return {
      ...record,
      sizeBytes: record.sizeBytes.toString(),
      contentUrl: CONTENT_MEDIA_URL(record.id),
    };
  }
}

function isMissingFile(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    error.code === 'ENOENT'
  );
}

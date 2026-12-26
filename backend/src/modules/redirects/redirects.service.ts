import { Injectable } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client';

import type { AdminIdentity } from '../../common/types/auth.types';
import { ApiException } from '../../common/exceptions/api.exception';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import {
  notFound,
  paginationMeta,
  resourceConflict,
  validationError,
} from '../content/content.utils';
import { PrismaService } from '../../prisma/prisma.service';
import type {
  CreateRedirectDto,
  RedirectListQueryDto,
  UpdateRedirectDto,
} from './dto/redirect.dto';
import {
  normalizeRedirectPath,
  validateRedirectGraph,
} from './redirect-paths';

const REDIRECT_SELECT = {
  id: true,
  sourcePath: true,
  destinationPath: true,
  statusCode: true,
  isActive: true,
  createdBy: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.RedirectSelect;

const REDIRECT_LOCK_NAMESPACE = 0x52454449;
const REDIRECT_LOCK_ID = 1;

@Injectable()
export class RedirectsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditLogsService,
  ) {}

  async resolve(path: string) {
    const sourcePath = normalizeRedirectPath(path);
    return this.prisma.$transaction(async (transaction) => {
      const visited = new Set<string>();
      let currentPath = sourcePath;
      let statusCode: number | undefined;
      for (let hops = 0; hops <= 5; hops += 1) {
        const redirect = await transaction.redirect.findUnique({
          where: { sourcePath: currentPath },
          select: { destinationPath: true, statusCode: true, isActive: true },
        });
        if (!redirect?.isActive) {
          if (statusCode === undefined) notFound();
          return { destinationPath: currentPath, statusCode };
        }
        if (hops === 5 || visited.has(currentPath)) {
          resourceConflict('Redirect chain is invalid');
        }
        visited.add(currentPath);
        statusCode ??= redirect.statusCode;
        currentPath = redirect.destinationPath;
      }
      return resourceConflict('Redirect chain is invalid');
    }, { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead });
  }

  async list(query: RedirectListQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;
    const where: Prisma.RedirectWhereInput = {
      ...(query.isActive === undefined ? {} : { isActive: query.isActive }),
      ...(query.search
        ? {
            OR: [
              { sourcePath: { contains: query.search, mode: 'insensitive' } },
              { destinationPath: { contains: query.search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };
    const orderBy: Prisma.RedirectOrderByWithRelationInput[] =
      query.sort === 'oldest'
        ? [{ createdAt: 'asc' }, { id: 'asc' }]
        : query.sort === 'newest'
          ? [{ createdAt: 'desc' }, { id: 'desc' }]
          : [{ sourcePath: 'asc' }, { id: 'asc' }];
    const [data, total] = await this.prisma.$transaction([
      this.prisma.redirect.findMany({
        where,
        select: REDIRECT_SELECT,
        orderBy,
        skip,
        take: limit,
      }),
      this.prisma.redirect.count({ where }),
    ]);

    return { data, meta: paginationMeta(total, page, limit) };
  }

  async getById(id: string) {
    const redirect = await this.prisma.redirect.findUnique({
      where: { id },
      select: REDIRECT_SELECT,
    });
    if (!redirect) notFound();
    return redirect;
  }

  async create(dto: CreateRedirectDto, actor: AdminIdentity, requestId: string) {
    const sourcePath = normalizeRedirectPath(dto.sourcePath);
    const destinationPath = normalizeRedirectPath(dto.destinationPath);

    try {
      return await this.prisma.$transaction(async (transaction) => {
        await this.lockRedirectWrites(transaction);
        const entries = await transaction.redirect.findMany({
          select: { sourcePath: true, destinationPath: true, isActive: true },
        });
        validateRedirectGraph([
          ...entries,
          {
            sourcePath,
            destinationPath,
            isActive: dto.isActive ?? true,
          },
        ]);
        const created = await transaction.redirect.create({
          data: {
            sourcePath,
            destinationPath,
            statusCode: dto.statusCode ?? 301,
            isActive: dto.isActive ?? true,
            createdBy: actor.id,
          },
          select: REDIRECT_SELECT,
        });
        await this.audit.record(
          {
            adminId: actor.id,
            action: 'REDIRECT_CREATED',
            requestId,
            entityType: 'Redirect',
            entityId: created.id,
            metadata: {
              sourcePath: created.sourcePath,
              destinationPath: created.destinationPath,
              statusCode: created.statusCode,
            },
          },
          transaction,
        );
        return created;
      });
    } catch (error) {
      this.throwDatabaseError(error);
    }
  }

  async update(
    id: string,
    dto: UpdateRedirectDto,
    actor: AdminIdentity,
    requestId: string,
  ) {
    if (
      dto.sourcePath === undefined &&
      dto.destinationPath === undefined &&
      dto.statusCode === undefined &&
      dto.isActive === undefined
    ) {
      validationError('At least one redirect field must be provided');
    }

    const sourcePath =
      dto.sourcePath === undefined ? undefined : normalizeRedirectPath(dto.sourcePath);
    const destinationPath =
      dto.destinationPath === undefined
        ? undefined
        : normalizeRedirectPath(dto.destinationPath);

    try {
      return await this.prisma.$transaction(async (transaction) => {
        await this.lockRedirectWrites(transaction);
        const current = await transaction.redirect.findUnique({
          where: { id },
          select: REDIRECT_SELECT,
        });
        if (!current) notFound();
        const entries = await transaction.redirect.findMany({
          where: { id: { not: id } },
          select: { sourcePath: true, destinationPath: true, isActive: true },
        });
        const next = {
          sourcePath: sourcePath ?? current.sourcePath,
          destinationPath: destinationPath ?? current.destinationPath,
          isActive: dto.isActive ?? current.isActive,
        };
        validateRedirectGraph([...entries, next]);

        const updated = await transaction.redirect.update({
          where: { id },
          data: {
            ...(sourcePath === undefined ? {} : { sourcePath }),
            ...(destinationPath === undefined ? {} : { destinationPath }),
            ...(dto.statusCode === undefined ? {} : { statusCode: dto.statusCode }),
            ...(dto.isActive === undefined ? {} : { isActive: dto.isActive }),
          },
          select: REDIRECT_SELECT,
        });
        await this.audit.record(
          {
            adminId: actor.id,
            action: 'REDIRECT_UPDATED',
            requestId,
            entityType: 'Redirect',
            entityId: id,
            metadata: {
              sourcePath: updated.sourcePath,
              destinationPath: updated.destinationPath,
              statusCode: updated.statusCode,
              isActive: updated.isActive,
            },
          },
          transaction,
        );
        return updated;
      });
    } catch (error) {
      this.throwDatabaseError(error);
    }
  }

  async delete(id: string, actor: AdminIdentity, requestId: string): Promise<void> {
    try {
      await this.prisma.$transaction(async (transaction) => {
        await this.lockRedirectWrites(transaction);
        const current = await transaction.redirect.findUnique({
          where: { id },
          select: { id: true, sourcePath: true, destinationPath: true },
        });
        if (!current) notFound();
        await transaction.redirect.delete({ where: { id } });
        await this.audit.record(
          {
            adminId: actor.id,
            action: 'REDIRECT_DELETED',
            requestId,
            entityType: 'Redirect',
            entityId: id,
            metadata: {
              sourcePath: current.sourcePath,
              destinationPath: current.destinationPath,
            },
          },
          transaction,
        );
      });
    } catch (error) {
      this.throwDatabaseError(error);
    }
  }

  private lockRedirectWrites(transaction: Prisma.TransactionClient): Promise<unknown> {
    return transaction.$queryRaw`
      SELECT 1 AS locked
      FROM (
        SELECT pg_advisory_xact_lock(
          ${REDIRECT_LOCK_NAMESPACE}::integer,
          ${REDIRECT_LOCK_ID}::integer
        )
      ) AS lock_result
    `;
  }

  private throwDatabaseError(error: unknown): never {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') {
        throw new ApiException(
          409,
          'DUPLICATE_RESOURCE',
          'A redirect with this source path already exists',
        );
      }
      if (error.code === 'P2025') notFound();
    }
    throw error;
  }
}

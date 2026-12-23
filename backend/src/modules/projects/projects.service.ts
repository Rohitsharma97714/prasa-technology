import { ForbiddenException, Injectable } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client';

import type { AdminIdentity } from '../../common/types/auth.types';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import {
  hasReadableText,
  ensureUniqueIds,
  invalidTransition,
  lockImageMedia,
  lockPublicImageMedia,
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
  validateHttpUrl,
  validationError,
} from '../content/content.utils';
import type {
  AdminProjectListQueryDto,
  ContentListQueryDto,
  ProjectListQueryDto,
} from '../content/dto/content-query.dto';
import type {
  ProjectImageInputDto,
  ProjectInputDto,
  UpdateProjectDto,
} from './dto/project-input.dto';
import type {
  ProjectCategoryInputDto,
  UpdateProjectCategoryDto,
} from './dto/project-category.dto';

const PROJECT_ADMIN_SELECT = {
  id: true,
  title: true,
  slug: true,
  categoryId: true,
  shortDescription: true,
  description: true,
  businessChallenge: true,
  solution: true,
  results: true,
  technologies: true,
  clientName: true,
  projectUrl: true,
  featuredMediaId: true,
  status: true,
  isFeatured: true,
  displayOrder: true,
  seoTitle: true,
  metaDescription: true,
  publishedAt: true,
  createdBy: true,
  updatedBy: true,
  createdAt: true,
  updatedAt: true,
  category: { select: { id: true, name: true, slug: true } },
  featuredMedia: { select: safeContentMediaSelect() },
  images: {
    orderBy: [{ displayOrder: 'asc' }, { id: 'asc' }],
    select: {
      id: true,
      caption: true,
      displayOrder: true,
      media: { select: safeContentMediaSelect() },
    },
  },
} satisfies Prisma.ProjectSelect;

const PROJECT_PUBLIC_SELECT = {
  id: true,
  title: true,
  slug: true,
  shortDescription: true,
  description: true,
  businessChallenge: true,
  solution: true,
  results: true,
  technologies: true,
  clientName: true,
  projectUrl: true,
  isFeatured: true,
  displayOrder: true,
  seoTitle: true,
  metaDescription: true,
  publishedAt: true,
  createdAt: true,
  updatedAt: true,
  category: { select: { id: true, name: true, slug: true } },
  featuredMedia: { select: safeContentMediaSelect() },
  images: {
    where: { media: { is: { visibility: 'PUBLIC', mediaType: 'IMAGE' } } },
    orderBy: [{ displayOrder: 'asc' }, { id: 'asc' }],
    select: {
      id: true,
      caption: true,
      displayOrder: true,
      media: { select: safeContentMediaSelect() },
    },
  },
} satisfies Prisma.ProjectSelect;

const CATEGORY_SELECT = {
  id: true,
  name: true,
  slug: true,
  description: true,
  displayOrder: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.ProjectCategorySelect;

function cleanRequired(value: string, field: string): string {
  const clean = sanitizePlainText(value);
  if (!clean) validationError(`${field} cannot be empty`);
  return clean;
}

function cleanRichRequired(value: string, field: string): string {
  const clean = sanitizeRichText(value);
  if (!hasReadableText(clean)) validationError(`${field} cannot be empty`);
  return clean;
}

function cleanOptional(value: string | null | undefined) {
  if (value === undefined || value === null) return value;
  return sanitizePlainText(value) || null;
}

function cleanList(values?: string[] | null): string[] {
  return (values ?? []).map((value) => sanitizePlainText(value)).filter(Boolean);
}

function cleanImages(images?: ProjectImageInputDto[]) {
  return (images ?? []).map((image) => ({
    mediaId: image.mediaId,
    caption: cleanOptional(image.caption),
    displayOrder: image.displayOrder ?? 0,
  }));
}

@Injectable()
export class ProjectsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditLogsService,
  ) {}

  async listPublic(query: ProjectListQueryDto) {
    const { page, limit, skip } = paginationValues(query);
    const where: Prisma.ProjectWhereInput = {
      status: 'PUBLISHED',
      publishedAt: { lte: new Date() },
      ...(query.featured === undefined ? {} : { isFeatured: query.featured }),
      ...(query.category ? { category: { is: { slug: query.category } } } : {}),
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
              { description: { contains: query.search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };
    const [records, total] = await this.prisma.$transaction([
      this.prisma.project.findMany({
        where,
        select: PROJECT_PUBLIC_SELECT,
        orderBy: [
          { isFeatured: 'desc' },
          { displayOrder: 'asc' },
          { id: 'asc' },
        ],
        skip,
        take: limit,
      }),
      this.prisma.project.count({ where }),
    ]);

    return {
      data: records.map((project) => ({
        ...project,
        featuredMedia: publicMedia(project.featuredMedia),
        images: project.images.map((image) => ({
          ...image,
          media: publicMedia(image.media),
        })),
      })),
      meta: paginationMeta(total, page, limit),
    };
  }

  async getPublicBySlug(slug: string) {
    const project = await this.prisma.project.findFirst({
      where: { slug, status: 'PUBLISHED', publishedAt: { lte: new Date() } },
      select: PROJECT_PUBLIC_SELECT,
    });
    if (!project) notFound();

    return {
      ...project,
      featuredMedia: publicMedia(project.featuredMedia),
      images: project.images.map((image) => ({
        ...image,
        media: publicMedia(image.media),
      })),
    };
  }

  async listAdmin(query: AdminProjectListQueryDto) {
    const { page, limit, skip } = paginationValues(query);
    const where: Prisma.ProjectWhereInput = {
      ...(query.status ? { status: query.status } : {}),
      ...(query.featured === undefined ? {} : { isFeatured: query.featured }),
      ...(query.category ? { category: { is: { slug: query.category } } } : {}),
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
      this.prisma.project.findMany({
        where,
        select: PROJECT_ADMIN_SELECT,
        orderBy: this.orderBy(query.sort),
        skip,
        take: limit,
      }),
      this.prisma.project.count({ where }),
    ]);
    return { data, meta: paginationMeta(total, page, limit) };
  }

  async getAdminById(id: string) {
    const project = await this.prisma.project.findUnique({
      where: { id },
      select: PROJECT_ADMIN_SELECT,
    });
    if (!project) notFound();
    return project;
  }

  async create(dto: ProjectInputDto, actor: AdminIdentity, requestId: string) {
    const slug = normalizeSlug(dto.slug ?? dto.title, 200);
    const images = cleanImages(dto.images);
    ensureUniqueIds(images.map(({ mediaId }) => mediaId), 'images');
    try {
      await this.validateReferences(
        this.prisma,
        dto.categoryId,
        dto.featuredMediaId,
        images,
      );
      return await this.prisma.$transaction(async (transaction) => {
        await lockImageMedia(transaction, [dto.featuredMediaId, ...images.map(({ mediaId }) => mediaId)]);
        const project = await transaction.project.create({
          data: {
            title: cleanRequired(dto.title, 'title'),
            slug,
            categoryId: dto.categoryId ?? null,
            shortDescription: cleanRequired(
              dto.shortDescription,
              'shortDescription',
            ),
            description: cleanRichRequired(dto.description, 'description'),
            businessChallenge: cleanOptional(dto.businessChallenge),
            solution: cleanOptional(dto.solution),
            results: cleanOptional(dto.results),
            technologies: cleanList(dto.technologies),
            clientName: cleanOptional(dto.clientName),
            projectUrl: validateHttpUrl(dto.projectUrl, 'projectUrl'),
            featuredMediaId: dto.featuredMediaId ?? null,
            status: 'DRAFT',
            isFeatured: dto.isFeatured ?? false,
            displayOrder: dto.displayOrder ?? 0,
            seoTitle: cleanOptional(dto.seoTitle),
            metaDescription: cleanOptional(dto.metaDescription),
            createdBy: actor.id,
            updatedBy: actor.id,
          },
          select: { id: true },
        });
        if (images.length > 0) {
          await transaction.projectImage.createMany({
            data: images.map((image) => ({ ...image, projectId: project.id })),
          });
        }
        await this.audit.record(
          {
            adminId: actor.id,
            action: 'PROJECT_CREATED',
            requestId,
            entityType: 'Project',
            entityId: project.id,
            metadata: { slug },
          },
          transaction,
        );
        return transaction.project.findUniqueOrThrow({
          where: { id: project.id },
          select: PROJECT_ADMIN_SELECT,
        });
      });
    } catch (error) {
      throwContentDatabaseError(error);
    }
  }

  async update(
    id: string,
    dto: UpdateProjectDto,
    actor: AdminIdentity,
    requestId: string,
  ) {
    try {
      return await this.prisma.$transaction(async (transaction) => {
        await transaction.$queryRaw`
          SELECT id FROM projects WHERE id = ${id}::uuid FOR UPDATE
        `;
        const current = await transaction.project.findUnique({
          where: { id },
          select: PROJECT_ADMIN_SELECT,
        });
        if (!current) notFound();
        this.assertEditable(current.status, actor);
        const slug =
          dto.slug === undefined
            ? undefined
            : normalizeSlug(dto.slug, 200);
        if (current.status === 'PUBLISHED' && slug && slug !== current.slug) {
          resourceConflict(
            'Changing a published slug requires redirect management',
          );
        }
        const images =
          dto.images === undefined ? undefined : cleanImages(dto.images);
        if (images) {
          ensureUniqueIds(images.map(({ mediaId }) => mediaId), 'images');
        }
        await this.validateReferences(
          transaction,
          dto.categoryId,
          dto.featuredMediaId,
          images,
          current.status === 'PUBLISHED',
        );
        await lockImageMedia(transaction, [
          dto.featuredMediaId === undefined
            ? current.featuredMediaId
            : dto.featuredMediaId,
          ...(images === undefined
            ? current.images.map(({ media }) => media.id)
            : images.map(({ mediaId }) => mediaId)),
        ], current.status === 'PUBLISHED');
        const update = await transaction.project.updateMany({
          where: {
            id,
            status: current.status,
          },
          data: {
            ...(dto.title === undefined
              ? {}
              : { title: cleanRequired(dto.title, 'title') }),
            ...(slug === undefined ? {} : { slug }),
            ...(dto.categoryId === undefined
              ? {}
              : { categoryId: dto.categoryId }),
            ...(dto.shortDescription === undefined
              ? {}
              : {
                  shortDescription: cleanRequired(
                    dto.shortDescription,
                    'shortDescription',
                  ),
                }),
            ...(dto.description === undefined
              ? {}
              : {
                  description: cleanRichRequired(
                    dto.description,
                    'description',
                  ),
                }),
            ...(dto.businessChallenge === undefined
              ? {}
              : { businessChallenge: cleanOptional(dto.businessChallenge) }),
            ...(dto.solution === undefined
              ? {}
              : { solution: cleanOptional(dto.solution) }),
            ...(dto.results === undefined
              ? {}
              : { results: cleanOptional(dto.results) }),
            ...(dto.technologies === undefined
              ? {}
              : { technologies: cleanList(dto.technologies) }),
            ...(dto.clientName === undefined
              ? {}
              : { clientName: cleanOptional(dto.clientName) }),
            ...(dto.projectUrl === undefined
              ? {}
              : {
                  projectUrl: validateHttpUrl(
                    dto.projectUrl,
                    'projectUrl',
                  ),
                }),
            ...(dto.featuredMediaId === undefined
              ? {}
              : { featuredMediaId: dto.featuredMediaId }),
            ...(dto.isFeatured === undefined
              ? {}
              : { isFeatured: dto.isFeatured }),
            ...(dto.displayOrder === undefined
              ? {}
              : { displayOrder: dto.displayOrder }),
            ...(dto.seoTitle === undefined
              ? {}
              : { seoTitle: cleanOptional(dto.seoTitle) }),
            ...(dto.metaDescription === undefined
              ? {}
              : { metaDescription: cleanOptional(dto.metaDescription) }),
            updatedBy: actor.id,
          },
        });
        if (update.count !== 1) {
          resourceConflict('Project status changed before the update');
        }
        if (images) {
          await transaction.projectImage.deleteMany({
            where: { projectId: id },
          });
          if (images.length > 0) {
            await transaction.projectImage.createMany({
              data: images.map((image) => ({ ...image, projectId: id })),
            });
          }
        }
        await this.audit.record(
          {
            adminId: actor.id,
            action: 'PROJECT_UPDATED',
            requestId,
            entityType: 'Project',
            entityId: id,
            metadata: { slug: slug ?? current.slug },
          },
          transaction,
        );
        return transaction.project.findUniqueOrThrow({
          where: { id },
          select: PROJECT_ADMIN_SELECT,
        });
      });
    } catch (error) {
      throwContentDatabaseError(error);
    }
  }

  async delete(id: string, actor: AdminIdentity, requestId: string) {
    await this.getAdminById(id);
    try {
      await this.prisma.$transaction(async (transaction) => {
        await transaction.project.delete({ where: { id } });
        await this.audit.record(
          {
            adminId: actor.id,
            action: 'PROJECT_DELETED',
            requestId,
            entityType: 'Project',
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
          SELECT id FROM projects WHERE id = ${id}::uuid FOR UPDATE
        `;
        const current = await transaction.project.findUnique({
          where: { id },
          select: PROJECT_ADMIN_SELECT,
        });
        if (!current) notFound();
        if (current.status !== 'DRAFT') {
          invalidTransition('Only draft projects can be published');
        }
        if (
          !hasReadableText(current.title) ||
          !hasReadableText(current.shortDescription) ||
          !hasReadableText(current.description)
        ) {
          validationError(
            'Title, short description, and description are required to publish',
          );
        }
        const images = current.images.map((image) => ({
          mediaId: image.media.id,
          caption: image.caption,
          displayOrder: image.displayOrder,
        }));
        await lockPublicImageMedia(transaction, [
          current.featuredMediaId,
          ...images.map(({ mediaId }) => mediaId),
        ]);
        await this.validateReferences(
          transaction,
          current.categoryId,
          current.featuredMediaId,
          images,
          true,
        );
        const result = await transaction.project.updateMany({
          where: { id, status: 'DRAFT' },
          data: { status: 'PUBLISHED', publishedAt: new Date(), updatedBy: actor.id },
        });
        if (result.count !== 1) {
          invalidTransition('Project status changed before publication');
        }
        const published = await transaction.project.findUniqueOrThrow({
          where: { id },
          select: PROJECT_ADMIN_SELECT,
        });
        await this.audit.record(
          {
            adminId: actor.id,
            action: 'PROJECT_PUBLISHED',
            requestId,
            entityType: 'Project',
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
        const result = await transaction.project.updateMany({
          where: { id, status: 'PUBLISHED' },
          data: { status: 'DRAFT', publishedAt: null, updatedBy: actor.id },
        });
        if (result.count !== 1) {
          invalidTransition('Only published projects can be unpublished');
        }
        const updated = await transaction.project.findUniqueOrThrow({
          where: { id },
          select: PROJECT_ADMIN_SELECT,
        });
        await this.audit.record(
          {
            adminId: actor.id,
            action: 'PROJECT_UNPUBLISHED',
            requestId,
            entityType: 'Project',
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

  async listPublicCategories() {
    return this.prisma.projectCategory.findMany({
      where: {
        projects: {
          some: { status: 'PUBLISHED', publishedAt: { lte: new Date() } },
        },
      },
      select: {
        ...CATEGORY_SELECT,
        _count: {
          select: {
            projects: {
              where: { status: 'PUBLISHED', publishedAt: { lte: new Date() } },
            },
          },
        },
      },
      orderBy: [{ displayOrder: 'asc' }, { id: 'asc' }],
    });
  }

  async listAdminCategories(query: ContentListQueryDto) {
    const { page, limit, skip } = paginationValues(query);
    const where: Prisma.ProjectCategoryWhereInput = query.search
      ? {
          OR: [
            { name: { contains: query.search, mode: 'insensitive' } },
            { slug: { contains: query.search, mode: 'insensitive' } },
          ],
        }
      : {};
    const [data, total] = await this.prisma.$transaction([
      this.prisma.projectCategory.findMany({
        where,
        select: CATEGORY_SELECT,
        orderBy: [{ displayOrder: 'asc' }, { id: 'asc' }],
        skip,
        take: limit,
      }),
      this.prisma.projectCategory.count({ where }),
    ]);
    return { data, meta: paginationMeta(total, page, limit) };
  }

  async getAdminCategory(id: string) {
    const category = await this.prisma.projectCategory.findUnique({
      where: { id },
      select: CATEGORY_SELECT,
    });
    if (!category) notFound();
    return category;
  }

  async createCategory(
    dto: ProjectCategoryInputDto,
    actor: AdminIdentity,
    requestId: string,
  ) {
    const name = cleanRequired(dto.name, 'name');
    const slug = normalizeSlug(dto.slug ?? name, 120);
    try {
      return await this.prisma.$transaction(async (transaction) => {
        const category = await transaction.projectCategory.create({
          data: {
            name,
            slug,
            description: cleanOptional(dto.description),
            displayOrder: dto.displayOrder ?? 0,
          },
          select: CATEGORY_SELECT,
        });
        await this.audit.record(
          {
            adminId: actor.id,
            action: 'PROJECT_CATEGORY_CREATED',
            requestId,
            entityType: 'ProjectCategory',
            entityId: category.id,
            metadata: { slug },
          },
          transaction,
        );
        return category;
      });
    } catch (error) {
      throwContentDatabaseError(error);
    }
  }

  async updateCategory(
    id: string,
    dto: UpdateProjectCategoryDto,
    actor: AdminIdentity,
    requestId: string,
  ) {
    const current = await this.prisma.projectCategory.findUnique({
      where: { id },
      select: CATEGORY_SELECT,
    });
    if (!current) notFound();
    const name =
      dto.name === undefined ? undefined : cleanRequired(dto.name, 'name');
    const slug =
      dto.slug === undefined
        ? undefined
        : normalizeSlug(dto.slug, 120);
    try {
      return await this.prisma.$transaction(async (transaction) => {
        const category = await transaction.projectCategory.update({
          where: { id },
          data: {
            ...(name === undefined ? {} : { name }),
            ...(slug === undefined ? {} : { slug }),
            ...(dto.description === undefined
              ? {}
              : { description: cleanOptional(dto.description) }),
            ...(dto.displayOrder === undefined
              ? {}
              : { displayOrder: dto.displayOrder }),
          },
          select: CATEGORY_SELECT,
        });
        await this.audit.record(
          {
            adminId: actor.id,
            action: 'PROJECT_CATEGORY_UPDATED',
            requestId,
            entityType: 'ProjectCategory',
            entityId: id,
            metadata: { slug: category.slug },
          },
          transaction,
        );
        return category;
      });
    } catch (error) {
      throwContentDatabaseError(error);
    }
  }

  async deleteCategory(id: string, actor: AdminIdentity, requestId: string) {
    const current = await this.prisma.projectCategory.findUnique({
      where: { id },
      select: { id: true, slug: true, _count: { select: { projects: true } } },
    });
    if (!current) notFound();
    if (current._count.projects > 0) {
      resourceConflict('Project category is still referenced by projects');
    }
    try {
      await this.prisma.$transaction(async (transaction) => {
        const deleted = await transaction.projectCategory.deleteMany({
          where: { id, projects: { none: {} } },
        });
        if (deleted.count !== 1) {
          resourceConflict('Project category is still referenced by projects');
        }
        await this.audit.record(
          {
            adminId: actor.id,
            action: 'PROJECT_CATEGORY_DELETED',
            requestId,
            entityType: 'ProjectCategory',
            entityId: id,
            metadata: { slug: current.slug },
          },
          transaction,
        );
      });
    } catch (error) {
      throwContentDatabaseError(error);
    }
  }

  private orderBy(sort?: string): Prisma.ProjectOrderByWithRelationInput[] {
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
    if (status !== 'DRAFT' && !actor.permissions.includes('projects.publish')) {
      throw new ForbiddenException(
        'Published or archived projects require publishing permission to edit',
      );
    }
  }

  private async validateReferences(
    client: PrismaService | Prisma.TransactionClient,
    categoryId?: string | null,
    featuredMediaId?: string | null,
    images?: Array<Pick<ProjectImageInputDto, 'mediaId'>>,
    requirePublic = false,
  ): Promise<void> {
    if (categoryId) {
      const category = await client.projectCategory.findUnique({
        where: { id: categoryId },
        select: { id: true },
      });
      if (!category) validationError('Project category does not exist');
    }

    const ids = [
      ...(featuredMediaId ? [featuredMediaId] : []),
      ...(images ?? []).map(({ mediaId }) => mediaId),
    ];
    if (ids.length === 0) return;
    ensureUniqueIds(
      (images ?? []).map(({ mediaId }) => mediaId),
      'images',
    );
    const media = await client.media.findMany({
      where: { id: { in: [...new Set(ids)] } },
      select: { id: true, mediaType: true, visibility: true },
    });
    const byId = new Map(media.map((item) => [item.id, item]));
    for (const id of ids) {
      const item = byId.get(id);
      if (
        !item ||
        item.mediaType !== 'IMAGE' ||
        (requirePublic && item.visibility !== 'PUBLIC')
      ) {
        validationError(
          'Referenced media must exist and be a public image before publication',
        );
      }
    }
  }
}

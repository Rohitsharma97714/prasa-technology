import { ForbiddenException, Injectable, Logger } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client';

import { ApiException } from '../../common/exceptions/api.exception';
import type { AdminIdentity } from '../../common/types/auth.types';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import {
  ensureUniqueIds,
  hasReadableText,
  invalidTransition,
  lockImageMedia,
  lockPublicImageMedia,
  notFound,
  normalizeName,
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
import type { AdminBlogListQueryDto, BlogListQueryDto } from '../content/dto/content-query.dto';
import type { BlogInputDto, ScheduleBlogDto, UpdateBlogDto } from './dto/blog-input.dto';
import type {
  BlogCategoryInputDto,
  BlogTagInputDto,
  UpdateBlogCategoryDto,
  UpdateBlogTagDto,
} from './dto/blog-taxonomy.dto';

const BLOG_ADMIN_SELECT = {
  id: true,
  categoryId: true,
  authorId: true,
  authorName: true,
  title: true,
  slug: true,
  excerpt: true,
  content: true,
  featuredMediaId: true,
  status: true,
  isFeatured: true,
  seoTitle: true,
  metaDescription: true,
  canonicalUrl: true,
  scheduledAt: true,
  publishedAt: true,
  createdBy: true,
  updatedBy: true,
  createdAt: true,
  updatedAt: true,
  category: { select: { id: true, name: true, slug: true } },
  author: { select: { id: true, fullName: true } },
  featuredMedia: { select: safeContentMediaSelect() },
  tags: {
    orderBy: { tag: { name: 'asc' } },
    select: { tag: { select: { id: true, name: true, slug: true } } },
  },
} satisfies Prisma.BlogPostSelect;

const BLOG_PUBLIC_SELECT = {
  id: true,
  authorName: true,
  title: true,
  slug: true,
  excerpt: true,
  content: true,
  status: true,
  isFeatured: true,
  seoTitle: true,
  metaDescription: true,
  canonicalUrl: true,
  publishedAt: true,
  createdAt: true,
  updatedAt: true,
  category: { select: { id: true, name: true, slug: true } },
  featuredMedia: { select: safeContentMediaSelect() },
  tags: {
    orderBy: { tag: { name: 'asc' } },
    select: { tag: { select: { id: true, name: true, slug: true } } },
  },
} satisfies Prisma.BlogPostSelect;

const BLOG_CATEGORY_SELECT = {
  id: true,
  name: true,
  slug: true,
  description: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.BlogCategorySelect;

const BLOG_TAG_SELECT = {
  id: true,
  name: true,
  slug: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.BlogTagSelect;

function cleanRequired(value: string, field: string): string {
  const clean = sanitizePlainText(value);
  if (!clean) validationError(`${field} cannot be empty`);
  return clean;
}

function cleanOptional(value: string | null | undefined) {
  if (value === undefined || value === null) return value;
  return sanitizePlainText(value) || null;
}

function cleanRichContent(value: string): string {
  const clean = sanitizeRichText(value);
  if (!hasReadableText(clean)) {
    validationError('Article content must contain readable text');
  }
  return clean;
}

function mapPublicPost<
  T extends {
    content: string;
    featuredMedia: {
      id: string;
      visibility: string;
      altText: string | null;
      caption: string | null;
      mimeType: string;
      mediaType: string;
    } | null;
  },
>(
  post: T,
) {
  return {
    ...post,
    content: sanitizeRichText(post.content),
    featuredMedia: publicMedia(post.featuredMedia),
  };
}

@Injectable()
export class BlogsService {
  private readonly logger = new Logger(BlogsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditLogsService,
  ) {}

  async listPublic(query: BlogListQueryDto) {
    this.assertBlogSort(query.sort);
    const { page, limit, skip } = paginationValues(query);
    const where: Prisma.BlogPostWhereInput = {
      status: 'PUBLISHED',
      publishedAt: { lte: new Date() },
      ...(query.featured === undefined ? {} : { isFeatured: query.featured }),
      ...(query.category ? { category: { is: { slug: query.category } } } : {}),
      ...(query.tag
        ? { tags: { some: { tag: { is: { slug: query.tag } } } } }
        : {}),
      ...(query.search
        ? {
            OR: [
              { title: { contains: query.search, mode: 'insensitive' } },
              { excerpt: { contains: query.search, mode: 'insensitive' } },
              { content: { contains: query.search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };
    const [records, total] = await this.prisma.$transaction([
      this.prisma.blogPost.findMany({
        where,
        select: BLOG_PUBLIC_SELECT,
        orderBy: this.orderBy(query.sort),
        skip,
        take: limit,
      }),
      this.prisma.blogPost.count({ where }),
    ]);

    return {
      data: records.map((post) => mapPublicPost(post)),
      meta: paginationMeta(total, page, limit),
    };
  }

  async getPublicBySlug(slug: string) {
    const post = await this.prisma.blogPost.findFirst({
      where: { slug, status: 'PUBLISHED', publishedAt: { lte: new Date() } },
      select: BLOG_PUBLIC_SELECT,
    });
    if (!post) notFound();
    return mapPublicPost(post);
  }

  async listAdmin(query: AdminBlogListQueryDto) {
    this.assertBlogSort(query.sort);
    const { page, limit, skip } = paginationValues(query);
    const where: Prisma.BlogPostWhereInput = {
      ...(query.status ? { status: query.status } : {}),
      ...(query.featured === undefined ? {} : { isFeatured: query.featured }),
      ...(query.category ? { category: { is: { slug: query.category } } } : {}),
      ...(query.tag
        ? { tags: { some: { tag: { is: { slug: query.tag } } } } }
        : {}),
      ...(query.search
        ? {
            OR: [
              { title: { contains: query.search, mode: 'insensitive' } },
              { excerpt: { contains: query.search, mode: 'insensitive' } },
              { content: { contains: query.search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };
    const [data, total] = await this.prisma.$transaction([
      this.prisma.blogPost.findMany({
        where,
        select: BLOG_ADMIN_SELECT,
        orderBy: this.orderBy(query.sort),
        skip,
        take: limit,
      }),
      this.prisma.blogPost.count({ where }),
    ]);
    return { data, meta: paginationMeta(total, page, limit) };
  }

  async getAdminById(id: string) {
    const post = await this.prisma.blogPost.findUnique({
      where: { id },
      select: BLOG_ADMIN_SELECT,
    });
    if (!post) notFound();
    return post;
  }

  async create(dto: BlogInputDto, actor: AdminIdentity, requestId: string) {
    const slug = normalizeSlug(dto.slug ?? dto.title, 220);
    const content = cleanRichContent(dto.content);
    const tagIds = dto.tagIds ?? [];
    ensureUniqueIds(tagIds, 'tagIds');
    const authorName = cleanRequired(
      dto.authorName ?? actor.fullName,
      'authorName',
    );
    try {
      await this.validateReferences(
        this.prisma,
        dto.categoryId,
        tagIds,
        actor.id,
        dto.featuredMediaId,
      );
      return await this.prisma.$transaction(async (transaction) => {
        await lockImageMedia(transaction, [dto.featuredMediaId]);
        const post = await transaction.blogPost.create({
          data: {
            title: cleanRequired(dto.title, 'title'),
            slug,
            excerpt: cleanOptional(dto.excerpt),
            content,
            authorName,
            authorId: actor.id,
            categoryId: dto.categoryId ?? null,
            featuredMediaId: dto.featuredMediaId ?? null,
            isFeatured: dto.isFeatured ?? false,
            seoTitle: cleanOptional(dto.seoTitle),
            metaDescription: cleanOptional(dto.metaDescription),
            canonicalUrl: validateHttpUrl(dto.canonicalUrl, 'canonicalUrl'),
            status: 'DRAFT',
            createdBy: actor.id,
            updatedBy: actor.id,
          },
          select: { id: true },
        });
        if (tagIds.length > 0) {
          await transaction.blogPostTag.createMany({
            data: tagIds.map((tagId) => ({ blogPostId: post.id, tagId })),
          });
        }
        await this.audit.record(
          {
            adminId: actor.id,
            action: 'BLOG_POST_CREATED',
            requestId,
            entityType: 'BlogPost',
            entityId: post.id,
            metadata: { slug },
          },
          transaction,
        );
        return transaction.blogPost.findUniqueOrThrow({
          where: { id: post.id },
          select: BLOG_ADMIN_SELECT,
        });
      });
    } catch (error) {
      throwContentDatabaseError(error);
    }
  }

  async update(
    id: string,
    dto: UpdateBlogDto,
    actor: AdminIdentity,
    requestId: string,
  ) {
    try {
      return await this.prisma.$transaction(async (transaction) => {
        await transaction.$queryRaw`
          SELECT id FROM blog_posts WHERE id = ${id}::uuid FOR UPDATE
        `;
        const current = await transaction.blogPost.findUnique({
          where: { id },
          select: BLOG_ADMIN_SELECT,
        });
        if (!current) notFound();
        this.assertEditable(current.status, actor);
        const slug =
          dto.slug === undefined
            ? undefined
            : normalizeSlug(dto.slug, 220);
        if (current.status === 'PUBLISHED' && slug && slug !== current.slug) {
          resourceConflict(
            'Changing a published slug requires redirect management',
          );
        }
        const tagIds = dto.tagIds;
        if (tagIds) ensureUniqueIds(tagIds, 'tagIds');
        await this.validateReferences(
          transaction,
          dto.categoryId,
          tagIds,
          dto.authorName === undefined ? undefined : (current.authorId ?? undefined),
          dto.featuredMediaId,
          current.status === 'PUBLISHED' || current.status === 'SCHEDULED',
        );
        await lockImageMedia(transaction, [
          dto.featuredMediaId === undefined
            ? current.featuredMediaId
            : dto.featuredMediaId,
        ], current.status === 'PUBLISHED' || current.status === 'SCHEDULED');
        const update = await transaction.blogPost.updateMany({
          where: {
            id,
            status: current.status,
          },
          data: {
            ...(dto.title === undefined
              ? {}
              : { title: cleanRequired(dto.title, 'title') }),
            ...(slug === undefined ? {} : { slug }),
            ...(dto.excerpt === undefined
              ? {}
              : { excerpt: cleanOptional(dto.excerpt) }),
            ...(dto.content === undefined
              ? {}
              : { content: cleanRichContent(dto.content) }),
            ...(dto.authorName === undefined
              ? {}
              : { authorName: cleanRequired(dto.authorName, 'authorName') }),
            ...(dto.categoryId === undefined
              ? {}
              : { categoryId: dto.categoryId }),
            ...(dto.featuredMediaId === undefined
              ? {}
              : { featuredMediaId: dto.featuredMediaId }),
            ...(dto.isFeatured === undefined
              ? {}
              : { isFeatured: dto.isFeatured }),
            ...(dto.seoTitle === undefined
              ? {}
              : { seoTitle: cleanOptional(dto.seoTitle) }),
            ...(dto.metaDescription === undefined
              ? {}
              : { metaDescription: cleanOptional(dto.metaDescription) }),
            ...(dto.canonicalUrl === undefined
              ? {}
              : {
                  canonicalUrl: validateHttpUrl(
                    dto.canonicalUrl,
                    'canonicalUrl',
                  ),
                }),
            updatedBy: actor.id,
          },
        });
        if (update.count !== 1) {
          resourceConflict('Article status changed before the update');
        }
        if (tagIds) {
          await transaction.blogPostTag.deleteMany({
            where: { blogPostId: id },
          });
          if (tagIds.length > 0) {
            await transaction.blogPostTag.createMany({
              data: tagIds.map((tagId) => ({ blogPostId: id, tagId })),
            });
          }
        }
        await this.audit.record(
          {
            adminId: actor.id,
            action: 'BLOG_POST_UPDATED',
            requestId,
            entityType: 'BlogPost',
            entityId: id,
            metadata: { slug: slug ?? current.slug },
          },
          transaction,
        );
        return transaction.blogPost.findUniqueOrThrow({
          where: { id },
          select: BLOG_ADMIN_SELECT,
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
        await transaction.blogPost.delete({ where: { id } });
        await this.audit.record(
          {
            adminId: actor.id,
            action: 'BLOG_POST_DELETED',
            requestId,
            entityType: 'BlogPost',
            entityId: id,
          },
          transaction,
        );
      });
    } catch (error) {
      throwContentDatabaseError(error);
    }
  }

  async preview(id: string) {
    const post = await this.getAdminById(id);
    return { ...post, content: sanitizeRichText(post.content) };
  }

  async publish(id: string, actor: AdminIdentity, requestId: string) {
    try {
      return await this.prisma.$transaction(async (transaction) => {
        await transaction.$queryRaw`
          SELECT id FROM blog_posts WHERE id = ${id}::uuid FOR UPDATE
        `;
        const current = await transaction.blogPost.findUnique({
          where: { id },
          select: BLOG_ADMIN_SELECT,
        });
        if (!current) notFound();
        if (!['DRAFT', 'SCHEDULED'].includes(current.status)) {
          invalidTransition('Only draft or scheduled articles can be published');
        }
        this.assertPublishable(current);
        await lockPublicImageMedia(transaction, [current.featuredMediaId]);
        await this.validateReferences(
          transaction,
          current.categoryId,
          current.tags.map(({ tag }) => tag.id),
          current.authorId ?? undefined,
          current.featuredMediaId,
          true,
        );
        const result = await transaction.blogPost.updateMany({
          where: { id, status: current.status },
          data: {
            status: 'PUBLISHED',
            scheduledAt: null,
            publishedAt: new Date(),
            updatedBy: actor.id,
          },
        });
        if (result.count !== 1) {
          invalidTransition('Article status changed before publication');
        }
        const published = await transaction.blogPost.findUniqueOrThrow({
          where: { id },
          select: BLOG_ADMIN_SELECT,
        });
        await this.audit.record(
          {
            adminId: actor.id,
            action: 'BLOG_POST_PUBLISHED',
            requestId,
            entityType: 'BlogPost',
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
        const result = await transaction.blogPost.updateMany({
          where: { id, status: 'PUBLISHED' },
          data: {
            status: 'DRAFT',
            publishedAt: null,
            scheduledAt: null,
            updatedBy: actor.id,
          },
        });
        if (result.count !== 1) {
          invalidTransition('Only published articles can be unpublished');
        }
        const post = await transaction.blogPost.findUniqueOrThrow({
          where: { id },
          select: BLOG_ADMIN_SELECT,
        });
        await this.audit.record(
          {
            adminId: actor.id,
            action: 'BLOG_POST_UNPUBLISHED',
            requestId,
            entityType: 'BlogPost',
            entityId: id,
          },
          transaction,
        );
        return post;
      });
    } catch (error) {
      throwContentDatabaseError(error);
    }
  }

  async schedule(
    id: string,
    dto: ScheduleBlogDto,
    actor: AdminIdentity,
    requestId: string,
  ) {
    const scheduledAt = new Date(dto.scheduledAt);
    if (!Number.isFinite(scheduledAt.getTime()) || scheduledAt <= new Date()) {
      validationError('scheduledAt must be a future ISO 8601 timestamp');
    }
    try {
      return await this.prisma.$transaction(async (transaction) => {
        await transaction.$queryRaw`
          SELECT id FROM blog_posts WHERE id = ${id}::uuid FOR UPDATE
        `;
        const current = await transaction.blogPost.findUnique({
          where: { id },
          select: BLOG_ADMIN_SELECT,
        });
        if (!current) notFound();
        if (!['DRAFT', 'SCHEDULED'].includes(current.status)) {
          invalidTransition('Only draft or scheduled articles can be scheduled');
        }
        this.assertPublishable(current);
        await lockPublicImageMedia(transaction, [current.featuredMediaId]);
        await this.validateReferences(
          transaction,
          current.categoryId,
          current.tags.map(({ tag }) => tag.id),
          current.authorId ?? undefined,
          current.featuredMediaId,
          true,
        );
        const result = await transaction.blogPost.updateMany({
          where: { id, status: current.status },
          data: {
            status: 'SCHEDULED',
            scheduledAt,
            publishedAt: null,
            updatedBy: actor.id,
          },
        });
        if (result.count !== 1) {
          invalidTransition('Article status changed before scheduling');
        }
        const post = await transaction.blogPost.findUniqueOrThrow({
          where: { id },
          select: BLOG_ADMIN_SELECT,
        });
        await this.audit.record(
          {
            adminId: actor.id,
            action: 'BLOG_POST_SCHEDULED',
            requestId,
            entityType: 'BlogPost',
            entityId: id,
            metadata: { scheduledAt: scheduledAt.toISOString() },
          },
          transaction,
        );
        return post;
      });
    } catch (error) {
      throwContentDatabaseError(error);
    }
  }

  async archive(id: string, actor: AdminIdentity, requestId: string) {
    const current = await this.getAdminById(id);
    if (current.status === 'ARCHIVED') {
      invalidTransition('Article is already archived');
    }
    try {
      return await this.prisma.$transaction(async (transaction) => {
        const result = await transaction.blogPost.updateMany({
          where: { id, status: current.status },
          data: { status: 'ARCHIVED', scheduledAt: null, updatedBy: actor.id },
        });
        if (result.count !== 1) {
          invalidTransition('Article status changed before archiving');
        }
        const post = await transaction.blogPost.findUniqueOrThrow({
          where: { id },
          select: BLOG_ADMIN_SELECT,
        });
        await this.audit.record(
          {
            adminId: actor.id,
            action: 'BLOG_POST_ARCHIVED',
            requestId,
            entityType: 'BlogPost',
            entityId: id,
          },
          transaction,
        );
        return post;
      });
    } catch (error) {
      throwContentDatabaseError(error);
    }
  }

  async listPublicCategories() {
    return this.prisma.blogCategory.findMany({
      where: {
        posts: {
          some: { status: 'PUBLISHED', publishedAt: { lte: new Date() } },
        },
      },
      select: {
        ...BLOG_CATEGORY_SELECT,
        _count: {
          select: {
            posts: {
              where: { status: 'PUBLISHED', publishedAt: { lte: new Date() } },
            },
          },
        },
      },
      orderBy: [{ name: 'asc' }, { id: 'asc' }],
    });
  }

  async listAdminCategories(query: BlogListQueryDto) {
    const { page, limit, skip } = paginationValues(query);
    const where: Prisma.BlogCategoryWhereInput = query.search
      ? {
          OR: [
            { name: { contains: query.search, mode: 'insensitive' } },
            { slug: { contains: query.search, mode: 'insensitive' } },
          ],
        }
      : {};
    const [data, total] = await this.prisma.$transaction([
      this.prisma.blogCategory.findMany({
        where,
        select: BLOG_CATEGORY_SELECT,
        orderBy: [{ name: 'asc' }, { id: 'asc' }],
        skip,
        take: limit,
      }),
      this.prisma.blogCategory.count({ where }),
    ]);
    return { data, meta: paginationMeta(total, page, limit) };
  }

  async getAdminCategory(id: string) {
    const category = await this.prisma.blogCategory.findUnique({
      where: { id },
      select: BLOG_CATEGORY_SELECT,
    });
    if (!category) notFound();
    return category;
  }

  async createCategory(
    dto: BlogCategoryInputDto,
    actor: AdminIdentity,
    requestId: string,
  ) {
    const name = normalizeName(dto.name);
    const slug = normalizeSlug(dto.slug ?? name, 120);
    try {
      return await this.prisma.$transaction(async (transaction) => {
        const category = await transaction.blogCategory.create({
          data: { name, slug, description: cleanOptional(dto.description) },
          select: BLOG_CATEGORY_SELECT,
        });
        await this.audit.record(
          {
            adminId: actor.id,
            action: 'BLOG_CATEGORY_CREATED',
            requestId,
            entityType: 'BlogCategory',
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
    dto: UpdateBlogCategoryDto,
    actor: AdminIdentity,
    requestId: string,
  ) {
    const current = await this.prisma.blogCategory.findUnique({
      where: { id },
      select: BLOG_CATEGORY_SELECT,
    });
    if (!current) notFound();
    try {
      return await this.prisma.$transaction(async (transaction) => {
        const category = await transaction.blogCategory.update({
          where: { id },
          data: {
            ...(dto.name === undefined
              ? {}
              : { name: normalizeName(dto.name) }),
            ...(dto.slug === undefined
              ? {}
              : { slug: normalizeSlug(dto.slug, 120) }),
            ...(dto.description === undefined
              ? {}
              : { description: cleanOptional(dto.description) }),
          },
          select: BLOG_CATEGORY_SELECT,
        });
        await this.audit.record(
          {
            adminId: actor.id,
            action: 'BLOG_CATEGORY_UPDATED',
            requestId,
            entityType: 'BlogCategory',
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
    const category = await this.prisma.blogCategory.findUnique({
      where: { id },
      select: { id: true, slug: true, _count: { select: { posts: true } } },
    });
    if (!category) notFound();
    if (category._count.posts > 0) {
      resourceConflict('Blog category is still referenced by articles');
    }
    try {
      await this.prisma.$transaction(async (transaction) => {
        const deleted = await transaction.blogCategory.deleteMany({
          where: { id, posts: { none: {} } },
        });
        if (deleted.count !== 1) {
          resourceConflict('Blog category is still referenced by articles');
        }
        await this.audit.record(
          {
            adminId: actor.id,
            action: 'BLOG_CATEGORY_DELETED',
            requestId,
            entityType: 'BlogCategory',
            entityId: id,
            metadata: { slug: category.slug },
          },
          transaction,
        );
      });
    } catch (error) {
      throwContentDatabaseError(error);
    }
  }

  async listPublicTags() {
    return this.prisma.blogTag.findMany({
      where: {
        posts: {
          some: {
            blogPost: {
              is: { status: 'PUBLISHED', publishedAt: { lte: new Date() } },
            },
          },
        },
      },
      select: {
        ...BLOG_TAG_SELECT,
        _count: {
          select: {
            posts: {
              where: {
                blogPost: {
                  is: { status: 'PUBLISHED', publishedAt: { lte: new Date() } },
                },
              },
            },
          },
        },
      },
      orderBy: [{ name: 'asc' }, { id: 'asc' }],
    });
  }

  async listAdminTags(query: BlogListQueryDto) {
    const { page, limit, skip } = paginationValues(query);
    const where: Prisma.BlogTagWhereInput = query.search
      ? {
          OR: [
            { name: { contains: query.search, mode: 'insensitive' } },
            { slug: { contains: query.search, mode: 'insensitive' } },
          ],
        }
      : {};
    const [data, total] = await this.prisma.$transaction([
      this.prisma.blogTag.findMany({
        where,
        select: BLOG_TAG_SELECT,
        orderBy: [{ name: 'asc' }, { id: 'asc' }],
        skip,
        take: limit,
      }),
      this.prisma.blogTag.count({ where }),
    ]);
    return { data, meta: paginationMeta(total, page, limit) };
  }

  async getAdminTag(id: string) {
    const tag = await this.prisma.blogTag.findUnique({
      where: { id },
      select: BLOG_TAG_SELECT,
    });
    if (!tag) notFound();
    return tag;
  }

  async createTag(
    dto: BlogTagInputDto,
    actor: AdminIdentity,
    requestId: string,
  ) {
    const name = normalizeName(dto.name);
    const slug = normalizeSlug(dto.slug ?? name, 100);
    try {
      return await this.prisma.$transaction(async (transaction) => {
        const tag = await transaction.blogTag.create({
          data: { name, slug },
          select: BLOG_TAG_SELECT,
        });
        await this.audit.record(
          {
            adminId: actor.id,
            action: 'BLOG_TAG_CREATED',
            requestId,
            entityType: 'BlogTag',
            entityId: tag.id,
            metadata: { slug },
          },
          transaction,
        );
        return tag;
      });
    } catch (error) {
      throwContentDatabaseError(error);
    }
  }

  async updateTag(
    id: string,
    dto: UpdateBlogTagDto,
    actor: AdminIdentity,
    requestId: string,
  ) {
    const current = await this.prisma.blogTag.findUnique({
      where: { id },
      select: BLOG_TAG_SELECT,
    });
    if (!current) notFound();
    try {
      return await this.prisma.$transaction(async (transaction) => {
        const tag = await transaction.blogTag.update({
          where: { id },
          data: {
            ...(dto.name === undefined
              ? {}
              : { name: normalizeName(dto.name) }),
            ...(dto.slug === undefined
              ? {}
              : { slug: normalizeSlug(dto.slug, 100) }),
          },
          select: BLOG_TAG_SELECT,
        });
        await this.audit.record(
          {
            adminId: actor.id,
            action: 'BLOG_TAG_UPDATED',
            requestId,
            entityType: 'BlogTag',
            entityId: id,
            metadata: { slug: tag.slug },
          },
          transaction,
        );
        return tag;
      });
    } catch (error) {
      throwContentDatabaseError(error);
    }
  }

  async deleteTag(id: string, actor: AdminIdentity, requestId: string) {
    const tag = await this.prisma.blogTag.findUnique({
      where: { id },
      select: { id: true, slug: true, _count: { select: { posts: true } } },
    });
    if (!tag) notFound();
    try {
      await this.prisma.$transaction(async (transaction) => {
        await transaction.blogTag.delete({ where: { id } });
        await this.audit.record(
          {
            adminId: actor.id,
            action: 'BLOG_TAG_DELETED',
            requestId,
            entityType: 'BlogTag',
            entityId: id,
            metadata: { slug: tag.slug, affectedPosts: tag._count.posts },
          },
          transaction,
        );
      });
    } catch (error) {
      throwContentDatabaseError(error);
    }
  }

  async publishDueScheduledPosts(batchSize = 50): Promise<number> {
    const now = new Date();
    const due = await this.prisma.blogPost.findMany({
      where: { status: 'SCHEDULED', scheduledAt: { lte: now } },
      select: { id: true },
      orderBy: [{ scheduledAt: 'asc' }, { id: 'asc' }],
      take: batchSize,
    });
    let publishedCount = 0;
    for (const { id } of due) {
      try {
        const result = await this.publishOneDuePost(id, now);
        if (result === 'published') publishedCount += 1;
      } catch {
        this.logger.error('Scheduled blog publication failed for one article.');
      }
    }
    return publishedCount;
  }

  async publishOneDuePost(
    id: string,
    now = new Date(),
  ): Promise<'published' | 'rejected' | 'skipped'> {
    return this.prisma.$transaction(async (transaction) => {
      await transaction.$queryRaw`
        SELECT id FROM blog_posts WHERE id = ${id}::uuid FOR UPDATE
      `;
      const current = await transaction.blogPost.findFirst({
        where: { id, status: 'SCHEDULED', scheduledAt: { lte: now } },
        select: {
          id: true,
          title: true,
          slug: true,
          excerpt: true,
          content: true,
          authorId: true,
          authorName: true,
          categoryId: true,
          featuredMediaId: true,
          featuredMedia: {
            select: { id: true, visibility: true, mediaType: true },
          },
          tags: { select: { tagId: true } },
          scheduledAt: true,
        },
      });
      if (!current || !current.scheduledAt) return 'skipped';

      let publicImageIsValid = true;
      try {
        await lockPublicImageMedia(transaction, [current.featuredMediaId]);
      } catch (error) {
        if (!(error instanceof ApiException)) throw error;
        publicImageIsValid = false;
      }
      const valid =
        publicImageIsValid &&
        hasReadableText(current.title) &&
        hasReadableText(current.authorName) &&
        hasReadableText(current.content) &&
        (!current.featuredMediaId ||
          (current.featuredMedia?.visibility === 'PUBLIC' &&
            current.featuredMedia.mediaType === 'IMAGE'));
      const status = valid ? 'PUBLISHED' : 'DRAFT';
      const update = await transaction.blogPost.updateMany({
        where: {
          id,
          status: 'SCHEDULED',
          scheduledAt: current.scheduledAt,
        },
        data: {
          status,
          scheduledAt: null,
          publishedAt: valid ? now : null,
        },
      });
      if (update.count !== 1) return 'skipped';

      await this.audit.record(
        {
          actorName: 'Scheduled publisher',
          action: valid
            ? 'BLOG_POST_PUBLISHED_BY_SCHEDULER'
            : 'BLOG_POST_SCHEDULE_PUBLICATION_REJECTED',
          requestId: `scheduler-${id}`,
          entityType: 'BlogPost',
          entityId: id,
          metadata: valid ? { slug: current.slug } : { reason: 'content_or_media_invalid' },
        },
        transaction,
      );
      return valid ? 'published' : 'rejected';
    });
  }

  private assertPublishable(post: {
    title: string;
    slug: string;
    authorName: string;
    content: string;
  }): void {
    if (
      !hasReadableText(post.title) ||
      !hasReadableText(post.slug) ||
      !hasReadableText(post.authorName) ||
      !hasReadableText(post.content)
    ) {
      validationError('Title, slug, author, and content are required to publish');
    }
  }

  private assertEditable(status: string, actor: AdminIdentity): void {
    if (status !== 'DRAFT' && !actor.permissions.includes('blogs.publish')) {
      throw new ForbiddenException(
        'Published, scheduled, or archived articles require publishing permission to edit',
      );
    }
  }

  private async validateReferences(
    client: PrismaService | Prisma.TransactionClient,
    categoryId?: string | null,
    tagIds?: string[],
    authorId?: string,
    featuredMediaId?: string | null,
    requirePublicMedia = false,
  ): Promise<void> {
    if (categoryId) {
      const category = await client.blogCategory.findUnique({
        where: { id: categoryId },
        select: { id: true },
      });
      if (!category) validationError('Blog category does not exist');
    }
    if (tagIds && tagIds.length > 0) {
      const tags = await client.blogTag.findMany({
        where: { id: { in: tagIds } },
        select: { id: true },
      });
      if (tags.length !== tagIds.length) {
        validationError('One or more blog tags do not exist');
      }
    }
    if (authorId) {
      const author = await client.admin.findFirst({
        where: { id: authorId, isActive: true },
        select: { id: true },
      });
      if (!author) validationError('Article author is not an active administrator');
    }
    if (featuredMediaId) {
      const media = await client.media.findUnique({
        where: { id: featuredMediaId },
        select: { mediaType: true, visibility: true },
      });
      if (
        !media ||
        media.mediaType !== 'IMAGE' ||
        (requirePublicMedia && media.visibility !== 'PUBLIC')
      ) {
        validationError(
          'Featured media must reference an existing public image before publication',
        );
      }
    }
  }

  private orderBy(sort?: string): Prisma.BlogPostOrderByWithRelationInput[] {
    switch (sort) {
      case 'oldest':
        return [{ publishedAt: 'asc' }, { id: 'asc' }];
      case 'title':
        return [{ title: 'asc' }, { id: 'asc' }];
      case 'displayOrder':
        return validationError('Blog sort must be newest, oldest, or title');
      default:
        return [{ publishedAt: 'desc' }, { id: 'desc' }];
    }
  }

  private assertBlogSort(sort?: string): void {
    if (sort === 'displayOrder') {
      validationError('Blog sort must be newest, oldest, or title');
    }
  }
}

import { ApiException } from '../../common/exceptions/api.exception';
import { Prisma } from '../../generated/prisma/client';

import sanitizeHtml from 'sanitize-html';

const RESERVED_SLUGS = new Set([
  'admin',
  'api',
  'archive',
  'auth',
  'blog-categories',
  'blog-tags',
  'create',
  'docs',
  'edit',
  'health',
  'preview',
  'project-categories',
  'publish',
  'robots-txt',
  'sitemap-xml',
  'unpublish',
]);

const RICH_TEXT_OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [
    'a',
    'blockquote',
    'br',
    'code',
    'del',
    'em',
    'h2',
    'h3',
    'h4',
    'hr',
    'li',
    'ol',
    'p',
    'pre',
    'strong',
    'sub',
    'sup',
    'table',
    'tbody',
    'td',
    'th',
    'thead',
    'tr',
    'u',
    'ul',
  ],
  allowedAttributes: {
    a: ['href', 'rel'],
  },
  allowedSchemes: ['http', 'https', 'mailto'],
  allowedSchemesAppliedToAttributes: ['href'],
  allowProtocolRelative: false,
  disallowedTagsMode: 'discard',
  transformTags: {
    a: sanitizeHtml.simpleTransform('a', {
      rel: 'nofollow noopener noreferrer',
    }),
  },
};

export interface PaginationInput {
  page?: number;
  limit?: number;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export function paginationValues(input: PaginationInput): {
  page: number;
  limit: number;
  skip: number;
} {
  const page = input.page ?? 1;
  const limit = input.limit ?? 10;

  return { page, limit, skip: (page - 1) * limit };
}

export function paginationMeta(
  total: number,
  page: number,
  limit: number,
): PaginationMeta {
  return {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  };
}

export function normalizeSlug(value: string, maximumLength: number): string {
  const slug = value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  if (
    !slug ||
    slug.length > maximumLength ||
    RESERVED_SLUGS.has(slug)
  ) {
    throw new ApiException(
      400,
      'VALIDATION_ERROR',
      'Slug is empty, reserved, or too long',
    );
  }

  return slug;
}

export function normalizeName(value: string): string {
  const name = sanitizePlainText(value)
    .normalize('NFKC')
    .trim()
    .replace(/\s+/g, ' ');
  if (!name) {
    throw new ApiException(400, 'VALIDATION_ERROR', 'Name cannot be empty');
  }

  return name;
}

export function sanitizeRichText(value: string): string {
  return sanitizeHtml(value, RICH_TEXT_OPTIONS).trim();
}

export function sanitizePlainText(value: string): string {
  return sanitizeHtml(value, {
    allowedTags: [],
    allowedAttributes: {},
  })
    .replace(/&nbsp;/gi, ' ')
    .trim();
}

export function hasReadableText(value: string): boolean {
  return sanitizePlainText(value).length > 0;
}

export function validateHttpUrl(
  value: string | null | undefined,
  fieldName: string,
): string | null | undefined {
  if (value === undefined || value === null || value === '') {
    return value;
  }

  if (value.length > 2048) {
    throw new ApiException(
      400,
      'VALIDATION_ERROR',
      `${fieldName} must be a valid HTTP or HTTPS URL`,
    );
  }

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new ApiException(
      400,
      'VALIDATION_ERROR',
      `${fieldName} must be a valid HTTP or HTTPS URL`,
    );
  }

  if (
    !['http:', 'https:'].includes(url.protocol) ||
    !url.hostname ||
    url.username ||
    url.password
  ) {
    throw new ApiException(
      400,
      'VALIDATION_ERROR',
      `${fieldName} must be a valid HTTP or HTTPS URL`,
    );
  }

  return url.toString();
}

export function ensureUniqueIds(values: string[], fieldName: string): void {
  if (new Set(values).size !== values.length) {
    throw new ApiException(
      400,
      'VALIDATION_ERROR',
      `${fieldName} must not contain duplicates`,
    );
  }
}

export function throwContentDatabaseError(error: unknown): never {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      throw new ApiException(
        409,
        'DUPLICATE_RESOURCE',
        'A resource with the same unique value already exists',
      );
    }

    if (['P2003', 'P2014'].includes(error.code)) {
      throw new ApiException(
        409,
        'RESOURCE_CONFLICT',
        'The operation conflicts with related content',
      );
    }

    if (error.code === 'P2025') {
      throw new ApiException(404, 'RESOURCE_NOT_FOUND', 'Resource not found');
    }
  }

  throw error;
}

export function notFound(): never {
  throw new ApiException(404, 'RESOURCE_NOT_FOUND', 'Resource not found');
}

export function resourceConflict(message: string): never {
  throw new ApiException(409, 'RESOURCE_CONFLICT', message);
}

export function invalidTransition(message: string): never {
  throw new ApiException(409, 'INVALID_STATUS_TRANSITION', message);
}

export function validationError(message: string): never {
  throw new ApiException(400, 'VALIDATION_ERROR', message);
}

export function safeContentMediaSelect() {
  return {
    id: true,
    visibility: true,
    altText: true,
    caption: true,
    mimeType: true,
    mediaType: true,
  } as const;
}

export interface PublicMedia {
  id: string;
  altText: string | null;
  caption: string | null;
  mimeType: string;
  mediaType: string;
}

export function publicMedia(
  media:
    | (PublicMedia & { visibility: string })
    | null,
): PublicMedia | null {
  if (!media || media.visibility !== 'PUBLIC' || media.mediaType !== 'IMAGE') return null;

  return {
    id: media.id,
    altText: media.altText,
    caption: media.caption,
    mimeType: media.mimeType,
    mediaType: media.mediaType,
  };
}

export async function lockPublicImageMedia(
  transaction: Prisma.TransactionClient,
  mediaIds: Array<string | null | undefined>,
): Promise<void> {
  return lockImageMedia(transaction, mediaIds, true);
}

export async function lockImageMedia(
  transaction: Prisma.TransactionClient,
  mediaIds: Array<string | null | undefined>,
  requirePublic = false,
): Promise<void> {
  const ids = [...new Set(mediaIds.filter((id): id is string => Boolean(id)).map((id) => id.toLowerCase()))].sort();
  if (ids.length === 0) return;
  const rows = await transaction.$queryRaw<
    Array<{ id: string; media_type: string; visibility: string }>
  >`
    SELECT id::text, media_type::text, visibility::text
    FROM media
    WHERE id = ANY(${ids}::uuid[])
    ORDER BY id
    FOR SHARE
  `;
  if (
    rows.length !== ids.length ||
    rows.some(
      ({ media_type, visibility }) =>
        media_type !== 'IMAGE' || (requirePublic && visibility !== 'PUBLIC'),
    )
  ) {
    validationError(
      requirePublic
        ? 'Published content must reference public images'
        : 'Content must reference images',
    );
  }
}

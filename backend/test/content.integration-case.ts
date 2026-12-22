import { randomBytes, randomUUID } from 'node:crypto';

import * as argon2 from 'argon2';
import cookieParser from 'cookie-parser';
import { ValidationPipe } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';

import { AppModule } from '../src/app.module';
import { requestIdMiddleware } from '../src/common/middleware/request-id.middleware';
import { ARGON2ID_OPTIONS } from '../src/modules/auth/services/password.service';
import { BlogsService } from '../src/modules/blogs/blogs.service';
import { PrismaService } from '../src/prisma/prisma.service';

const FRONTEND_ORIGIN = 'http://localhost:3000';
const runPrefix = `content-int-${randomUUID().replaceAll('-', '').slice(0, 12)}`;

type TestAgent = ReturnType<typeof request.agent>;
type ApiResponse = {
  body: {
    data?: Record<string, unknown>;
    meta?: { page: number; limit: number; total: number; totalPages: number };
    error?: { code: string; message: string };
  };
  headers: Record<string, unknown>;
  status: number;
};

interface FixtureAdmin {
  id: string;
  email: string;
  password: string;
}

let app: INestApplication | undefined;
let prisma: PrismaService;
let blogsService: BlogsService;
let superAdmin: FixtureAdmin;
let editor: FixtureAdmin;
let superAdminAgent: TestAgent;
let editorAgent: TestAgent;
let superAdminCsrf: string;
let editorCsrf: string;
let superAdminRoleId: string;
let editorRoleId: string;
const adminIds: string[] = [];
const serviceIds: string[] = [];
const projectIds: string[] = [];
const projectCategoryIds: string[] = [];
const blogIds: string[] = [];
const blogCategoryIds: string[] = [];
const blogTagIds: string[] = [];
const mediaIds: string[] = [];
const requestIds = new Set<string>();

function randomPassword(): string {
  return `T!${randomBytes(36).toString('base64url')}z9`;
}

async function track<T extends ApiResponse>(response: PromiseLike<T>): Promise<T> {
  const resolved = await response;
  const requestId = resolved.headers['x-request-id'];
  if (typeof requestId === 'string') requestIds.add(requestId);
  return resolved;
}

async function authenticate(email: string, password: string): Promise<{
  agent: TestAgent;
  csrf: string;
}> {
  const agent = request.agent(app!.getHttpServer());
  const preAuth = await track(agent.get('/api/v1/auth/csrf-token').expect(200));
  const response = await track(
    agent
      .post('/api/v1/auth/login')
      .set('Origin', FRONTEND_ORIGIN)
      .set('X-CSRF-Token', preAuth.body.data.token as string)
      .send({ email, password })
      .expect(200),
  );
  expect(response.headers['cache-control']).toBe('no-store');
  const csrf = await track(agent.get('/api/v1/auth/csrf-token').expect(200));
  return { agent, csrf: csrf.body.data.token as string };
}

function post(
  agent: TestAgent,
  csrf: string,
  path: string,
  body?: Record<string, unknown>,
) {
  let action = agent.post(path).set('Origin', FRONTEND_ORIGIN).set('X-CSRF-Token', csrf);
  if (body) action = action.send(body);
  return track(action);
}

function patch(
  agent: TestAgent,
  csrf: string,
  path: string,
  body: Record<string, unknown>,
) {
  return track(
    agent
      .patch(path)
      .set('Origin', FRONTEND_ORIGIN)
      .set('X-CSRF-Token', csrf)
      .send(body),
  );
}

async function createAdmin(
  label: string,
  roleId: string,
): Promise<FixtureAdmin> {
  const email = `${runPrefix}-${label}@example.test`;
  const password = randomPassword();
  const passwordHash = await argon2.hash(password, ARGON2ID_OPTIONS);
  const admin = await prisma.admin.create({
    data: {
      fullName: `Integration ${label}`,
      email,
      passwordHash,
      roleId,
      isActive: true,
    },
    select: { id: true },
  });
  adminIds.push(admin.id);
  return { id: admin.id, email, password };
}

async function createPublicImage(visibility: 'PUBLIC' | 'PRIVATE'): Promise<string> {
  const media = await prisma.media.create({
    data: {
      originalName: 'integration-image.png',
      storageKey: `${runPrefix}/${randomUUID()}.png`,
      storageProvider: 'local',
      mimeType: 'image/png',
      mediaType: 'IMAGE',
      visibility,
      sizeBytes: BigInt(128),
      width: 32,
      height: 32,
      altText: 'Integration image',
      uploadedBy: superAdmin.id,
    },
    select: { id: true },
  });
  mediaIds.push(media.id);
  return media.id;
}

function servicePayload(suffix: string) {
  return {
    title: `Integration Service ${suffix}`,
    slug: `${runPrefix}-service-${suffix}`,
    shortDescription: 'Isolated test service summary',
    description: '<p>Isolated service description.</p>',
    features: [{ title: 'Feature', description: 'Validated feature' }],
    benefits: [{ title: 'Benefit', description: 'Validated benefit' }],
    processSteps: [{ title: 'Step', description: 'Validated step' }],
    technologies: ['TypeScript', 'PostgreSQL'],
    faqs: [{ question: 'Question?', answer: 'Answer.' }],
  };
}

function projectPayload(
  suffix: string,
  categoryId: string,
  mediaId: string,
) {
  return {
    title: `Integration Project ${suffix}`,
    slug: `${runPrefix}-project-${suffix}`,
    categoryId,
    shortDescription: 'Isolated test portfolio summary',
    description: '<p>Verified project description.</p>',
    businessChallenge: 'A controlled test challenge.',
    solution: 'A controlled test solution.',
    results: 'A controlled test result.',
    technologies: ['NestJS'],
    clientName: 'Fictional Integration Fixture',
    projectUrl: 'https://example.test/work',
    featuredMediaId: mediaId,
    images: [{ mediaId, caption: 'Fixture image', displayOrder: 0 }],
    isFeatured: true,
  };
}

function blogPayload(
  suffix: string,
  categoryId: string,
  tagIds: string[],
  featuredMediaId?: string,
) {
  return {
    title: `Integration Article ${suffix}`,
    slug: `${runPrefix}-article-${suffix}`,
    excerpt: 'A test-only article excerpt.',
    content:
      '<h2>Safe heading</h2><p onclick="run()">Safe <strong>content</strong></p><script>doNotRun()</script><a href="javascript:run()">unsafe link</a>',
    categoryId,
    tagIds,
    ...(featuredMediaId ? { featuredMediaId } : {}),
    isFeatured: true,
    seoTitle: 'Integration article SEO title',
    metaDescription: 'A private database test fixture, never real content.',
    canonicalUrl: 'https://example.test/articles/integration',
  };
}

beforeAll(async () => {
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();

  app = moduleRef.createNestApplication();
  app.setGlobalPrefix('api/v1');
  app.use(requestIdMiddleware);
  app.use(cookieParser());
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  await app.init();
  prisma = app.get(PrismaService);
  blogsService = app.get(BlogsService);

  const database = await prisma.$queryRaw<
    Array<{ database_name: string }>
  >`SELECT current_database() AS database_name`;
  if (database[0]?.database_name !== 'prasa_test') {
    throw new Error('Refusing content integration writes outside prasa_test.');
  }

  const [superAdminRole, editorRole] = await Promise.all([
    prisma.role.findUniqueOrThrow({
      where: { name: 'SUPER_ADMIN' },
      select: { id: true },
    }),
    prisma.role.findUniqueOrThrow({
      where: { name: 'EDITOR' },
      select: { id: true },
    }),
  ]);
  superAdminRoleId = superAdminRole.id;
  editorRoleId = editorRole.id;
  superAdmin = await createAdmin('super', superAdminRoleId);
  editor = await createAdmin('editor', editorRoleId);

  const [superAgent, editorSession] = await Promise.all([
    authenticate(superAdmin.email, superAdmin.password),
    authenticate(editor.email, editor.password),
  ]);
  superAdminAgent = superAgent.agent;
  superAdminCsrf = superAgent.csrf;
  editorAgent = editorSession.agent;
  editorCsrf = editorSession.csrf;
});

afterAll(async () => {
  if (prisma) {
    await prisma.activityLog.deleteMany({
      where: {
        OR: [
          ...(requestIds.size > 0
            ? [{ requestId: { in: [...requestIds] } }]
            : []),
          ...(adminIds.length > 0 ? [{ adminId: { in: adminIds } }] : []),
          ...([
            ...serviceIds,
            ...projectIds,
            ...projectCategoryIds,
            ...blogIds,
            ...blogCategoryIds,
            ...blogTagIds,
          ].length > 0
            ? [
                {
                  entityId: {
                    in: [
                      ...serviceIds,
                      ...projectIds,
                      ...projectCategoryIds,
                      ...blogIds,
                      ...blogCategoryIds,
                      ...blogTagIds,
                    ],
                  },
                },
              ]
            : []),
        ],
      },
    });
    if (blogIds.length > 0) {
      await prisma.blogPost.deleteMany({ where: { id: { in: blogIds } } });
    }
    if (projectIds.length > 0) {
      await prisma.project.deleteMany({ where: { id: { in: projectIds } } });
    }
    if (serviceIds.length > 0) {
      await prisma.service.deleteMany({ where: { id: { in: serviceIds } } });
    }
    if (projectCategoryIds.length > 0) {
      await prisma.projectCategory.deleteMany({
        where: { id: { in: projectCategoryIds } },
      });
    }
    if (blogCategoryIds.length > 0) {
      await prisma.blogCategory.deleteMany({
        where: { id: { in: blogCategoryIds } },
      });
    }
    if (blogTagIds.length > 0) {
      await prisma.blogTag.deleteMany({ where: { id: { in: blogTagIds } } });
    }
    if (mediaIds.length > 0) {
      await prisma.media.deleteMany({ where: { id: { in: mediaIds } } });
    }
    if (adminIds.length > 0) {
      await prisma.session.deleteMany({ where: { adminId: { in: adminIds } } });
      await prisma.admin.deleteMany({ where: { id: { in: adminIds } } });
    }
  }
  await app?.close();
});

describe('Real PostgreSQL content management integration', () => {
  it('rejects admin mutations without valid CSRF and origin checks', async () => {
    const missingCsrf = await track(
      superAdminAgent
        .post('/api/v1/admin/services')
        .set('Origin', FRONTEND_ORIGIN)
        .send(servicePayload('missing-csrf')),
    );
    expect(missingCsrf.status).toBe(403);

    const untrustedOrigin = await track(
      superAdminAgent
        .post('/api/v1/admin/services')
        .set('Origin', 'https://untrusted.example')
        .set('X-CSRF-Token', superAdminCsrf)
        .send(servicePayload('untrusted-origin')),
    );
    expect(untrustedOrigin.status).toBe(403);
  });

  it('creates services as drafts, validates nested objects, and hides drafts publicly', async () => {
    const payload = servicePayload('draft');
    const created = await post(
      superAdminAgent,
      superAdminCsrf,
      '/api/v1/admin/services',
      payload,
    );
    expect(created.status).toBe(201);
    expect(created.body.data.status).toBe('DRAFT');
    serviceIds.push(created.body.data.id);

    const publicList = await track(
      request(app!.getHttpServer())
        .get(`/api/v1/services?search=${encodeURIComponent(payload.title)}`)
        .expect(200),
    );
    expect(publicList.body.data).toHaveLength(0);
    expect(publicList.body.meta.total).toBe(0);
    await track(
      request(app!.getHttpServer())
        .get(`/api/v1/services/${payload.slug}`)
        .expect(404),
    );

    const invalidNested = await post(
      superAdminAgent,
      superAdminCsrf,
      '/api/v1/admin/services',
      {
        ...servicePayload('invalid'),
        features: [{ title: 'Feature', description: 'Safe', extra: 'blocked' }],
      },
    );
    expect(invalidNested.status).toBe(400);

    const duplicate = await post(
      superAdminAgent,
      superAdminCsrf,
      '/api/v1/admin/services',
      payload,
    );
    expect(duplicate.status).toBe(409);
    expect(duplicate.body.error.code).toBe('DUPLICATE_RESOURCE');
  });

  it('publishes services atomically, enforces editor restrictions, and immediately unpublishes', async () => {
    const payload = servicePayload('publication');
    const created = await post(
      superAdminAgent,
      superAdminCsrf,
      '/api/v1/admin/services',
      payload,
    );
    expect(created.status).toBe(201);
    const id = created.body.data.id as string;
    serviceIds.push(id);

    const editorDraftUpdate = await patch(
      editorAgent,
      editorCsrf,
      `/api/v1/admin/services/${id}`,
      { shortDescription: 'Updated by an editor on a draft.' },
    );
    expect(editorDraftUpdate.status).toBe(200);

    const publish = await post(
      superAdminAgent,
      superAdminCsrf,
      `/api/v1/admin/services/${id}/publish`,
    );
    expect(publish.status).toBe(201);
    expect(publish.body.data.status).toBe('PUBLISHED');
    expect(publish.body.data.publishedAt).toBeDefined();

    const forbiddenUpdate = await patch(
      editorAgent,
      editorCsrf,
      `/api/v1/admin/services/${id}`,
      { shortDescription: 'Must not alter a published service.' },
    );
    expect(forbiddenUpdate.status).toBe(403);

    const changedSlug = await patch(
      superAdminAgent,
      superAdminCsrf,
      `/api/v1/admin/services/${id}`,
      { slug: `${runPrefix}-changed-slug` },
    );
    expect(changedSlug.status).toBe(409);

    const publicDetail = await track(
      request(app!.getHttpServer())
        .get(`/api/v1/services/${payload.slug}`)
        .expect(200),
    );
    expect(publicDetail.body.data.title).toBe(payload.title);
    expect(publicDetail.body.data.features[0]).toEqual(payload.features[0]);
    expect(publicDetail.body.data.createdBy).toBeUndefined();

    const audit = await prisma.activityLog.findFirst({
      where: { entityType: 'Service', entityId: id, action: 'SERVICE_PUBLISHED' },
      select: { adminId: true, metadata: true },
    });
    expect(audit?.adminId).toBe(superAdmin.id);
    expect(audit?.metadata).toEqual({ slug: payload.slug });

    const unpublish = await post(
      superAdminAgent,
      superAdminCsrf,
      `/api/v1/admin/services/${id}/unpublish`,
    );
    expect(unpublish.status).toBe(201);
    expect(unpublish.body.data.status).toBe('DRAFT');
    await track(
      request(app!.getHttpServer())
        .get(`/api/v1/services/${payload.slug}`)
        .expect(404),
    );
    const repeated = await post(
      superAdminAgent,
      superAdminCsrf,
      `/api/v1/admin/services/${id}/unpublish`,
    );
    expect(repeated.status).toBe(409);
  });

  it('allows only one concurrent publication of the same draft', async () => {
    const created = await post(
      superAdminAgent,
      superAdminCsrf,
      '/api/v1/admin/services',
      servicePayload('concurrent-publish'),
    );
    expect(created.status).toBe(201);
    const id = created.body.data.id as string;
    serviceIds.push(id);

    const results = await Promise.all([
      post(
        superAdminAgent,
        superAdminCsrf,
        `/api/v1/admin/services/${id}/publish`,
      ),
      post(
        superAdminAgent,
        superAdminCsrf,
        `/api/v1/admin/services/${id}/publish`,
      ),
    ]);
    expect(results.map(({ status }) => status).sort()).toEqual([201, 409]);
    expect(
      await prisma.activityLog.count({
        where: { entityId: id, action: 'SERVICE_PUBLISHED' },
      }),
    ).toBe(1);
  });

  it('manages project categories and projects without leaking private media metadata', async () => {
    const category = await post(
      superAdminAgent,
      superAdminCsrf,
      '/api/v1/admin/project-categories',
      {
        name: `Integration Project Category ${runPrefix}`,
        slug: `${runPrefix}-project-category`,
      },
    );
    expect(category.status).toBe(201);
    const categoryId = category.body.data.id as string;
    projectCategoryIds.push(categoryId);

    const mediaId = await createPublicImage('PUBLIC');
    const payload = projectPayload('published', categoryId, mediaId);
    const created = await post(
      superAdminAgent,
      superAdminCsrf,
      '/api/v1/admin/projects',
      payload,
    );
    expect(created.status).toBe(201);
    const projectId = created.body.data.id as string;
    projectIds.push(projectId);
    expect(created.body.data.status).toBe('DRAFT');

    const draftCategoryList = await track(
      request(app!.getHttpServer()).get('/api/v1/project-categories').expect(200),
    );
    expect(
      draftCategoryList.body.data.some((item: { id: string }) => item.id === categoryId),
    ).toBe(false);

    const unsafeUrl = await post(
      superAdminAgent,
      superAdminCsrf,
      '/api/v1/admin/projects',
      {
        ...projectPayload('unsafe-url', categoryId, mediaId),
        projectUrl: 'javascript:alert(1)',
      },
    );
    expect(unsafeUrl.status).toBe(400);

    const publish = await post(
      superAdminAgent,
      superAdminCsrf,
      `/api/v1/admin/projects/${projectId}/publish`,
    );
    expect(publish.status).toBe(201);
    expect(publish.body.data.status).toBe('PUBLISHED');

    const publicList = await track(
      request(app!.getHttpServer())
        .get(`/api/v1/projects?category=${runPrefix}-project-category&search=${encodeURIComponent(payload.title)}&limit=1&page=1`)
        .expect(200),
    );
    expect(publicList.body.data).toHaveLength(1);
    expect(publicList.body.meta.total).toBe(1);
    expect(publicList.body.data[0].featuredMedia.visibility).toBeUndefined();
    expect(publicList.body.data[0].featuredMedia.storageKey).toBeUndefined();
    expect(publicList.body.data[0].images[0].media.storageKey).toBeUndefined();

    const publicCategories = await track(
      request(app!.getHttpServer()).get('/api/v1/project-categories').expect(200),
    );
    expect(
      publicCategories.body.data.find((item: { id: string }) => item.id === categoryId)
        ._count.projects,
    ).toBe(1);

    const editorUpdate = await patch(
      editorAgent,
      editorCsrf,
      `/api/v1/admin/projects/${projectId}`,
      { results: 'Unauthorized published edit.' },
    );
    expect(editorUpdate.status).toBe(403);

    const categoryDelete = await track(
      superAdminAgent
        .delete(`/api/v1/admin/project-categories/${categoryId}`)
        .set('Origin', FRONTEND_ORIGIN)
        .set('X-CSRF-Token', superAdminCsrf),
    );
    expect(categoryDelete.status).toBe(409);

    const privateMediaId = await createPublicImage('PRIVATE');
    const privateProject = await post(
      superAdminAgent,
      superAdminCsrf,
      '/api/v1/admin/projects',
      projectPayload('private-media', categoryId, privateMediaId),
    );
    expect(privateProject.status).toBe(201);
    projectIds.push(privateProject.body.data.id as string);
    const privatePublish = await post(
      superAdminAgent,
      superAdminCsrf,
      `/api/v1/admin/projects/${privateProject.body.data.id}/publish`,
    );
    expect(privatePublish.status).toBe(400);
  });

  it('manages blog categories, tags, sanitized articles, and published-only filters', async () => {
    const category = await post(
      superAdminAgent,
      superAdminCsrf,
      '/api/v1/admin/blog-categories',
      {
        name: `Integration Blog Category ${runPrefix}`,
        slug: `${runPrefix}-blog-category`,
      },
    );
    expect(category.status).toBe(201);
    const categoryId = category.body.data.id as string;
    blogCategoryIds.push(categoryId);

    const tag = await post(
      superAdminAgent,
      superAdminCsrf,
      '/api/v1/admin/blog-tags',
      {
        name: `Integration Tag ${runPrefix}`,
        slug: `${runPrefix}-blog-tag`,
      },
    );
    expect(tag.status).toBe(201);
    const tagId = tag.body.data.id as string;
    blogTagIds.push(tagId);

    const mediaId = await createPublicImage('PUBLIC');
    const payload = blogPayload('published', categoryId, [tagId], mediaId);
    const created = await post(
      superAdminAgent,
      superAdminCsrf,
      '/api/v1/admin/blogs',
      payload,
    );
    expect(created.status).toBe(201);
    const blogId = created.body.data.id as string;
    blogIds.push(blogId);
    expect(created.body.data.status).toBe('DRAFT');
    expect(created.body.data.author.email).toBeUndefined();
    expect(created.body.data.authorId).toBe(superAdmin.id);

    const publicDrafts = await track(
      request(app!.getHttpServer())
        .get(`/api/v1/blogs?search=${encodeURIComponent(payload.title)}`)
        .expect(200),
    );
    expect(publicDrafts.body.data).toHaveLength(0);
    expect(publicDrafts.body.meta.total).toBe(0);

    const draftTags = await track(
      request(app!.getHttpServer()).get('/api/v1/blog-tags').expect(200),
    );
    expect(draftTags.body.data.some((item: { id: string }) => item.id === tagId)).toBe(
      false,
    );
    const draftCategories = await track(
      request(app!.getHttpServer()).get('/api/v1/blog-categories').expect(200),
    );
    expect(
      draftCategories.body.data.some((item: { id: string }) => item.id === categoryId),
    ).toBe(false);

    const preview = await track(
      superAdminAgent.get(`/api/v1/admin/blogs/${blogId}/preview`),
    );
    expect(preview.status).toBe(200);
    expect(preview.body.data.content).not.toContain('<script');
    expect(preview.body.data.content).not.toContain('onclick');
    expect(preview.body.data.content).not.toContain('javascript:');

    const noPermission = await post(
      editorAgent,
      editorCsrf,
      `/api/v1/admin/blogs/${blogId}/publish`,
    );
    expect(noPermission.status).toBe(403);
    const publish = await post(
      superAdminAgent,
      superAdminCsrf,
      `/api/v1/admin/blogs/${blogId}/publish`,
    );
    expect(publish.status).toBe(201);
    expect(publish.body.data.status).toBe('PUBLISHED');

    const publicList = await track(
      request(app!.getHttpServer())
        .get(`/api/v1/blogs?category=${runPrefix}-blog-category&tag=${runPrefix}-blog-tag&search=${encodeURIComponent(payload.title)}&limit=1&page=1&sort=newest`)
        .expect(200),
    );
    expect(publicList.body.data).toHaveLength(1);
    expect(publicList.body.meta.total).toBe(1);
    expect(publicList.body.data[0].content).not.toContain('<script');
    expect(publicList.body.data[0].content).not.toContain('onclick');
    expect(publicList.body.data[0].author).toBeUndefined();
    expect(publicList.body.data[0].authorId).toBeUndefined();
    expect(publicList.body.data[0].createdBy).toBeUndefined();
    expect(publicList.body.data[0].featuredMedia.visibility).toBeUndefined();

    const publicTag = await track(
      request(app!.getHttpServer()).get('/api/v1/blog-tags').expect(200),
    );
    expect(
      publicTag.body.data.find((item: { id: string }) => item.id === tagId)._count.posts,
    ).toBe(1);

    const deleteTag = await track(
      superAdminAgent
        .delete(`/api/v1/admin/blog-tags/${tagId}`)
        .set('Origin', FRONTEND_ORIGIN)
        .set('X-CSRF-Token', superAdminCsrf),
    );
    expect(deleteTag.status).toBe(204);
    expect(
      await prisma.blogPostTag.count({ where: { blogPostId: blogId } }),
    ).toBe(0);

    const categoryDelete = await track(
      superAdminAgent
        .delete(`/api/v1/admin/blog-categories/${categoryId}`)
        .set('Origin', FRONTEND_ORIGIN)
        .set('X-CSRF-Token', superAdminCsrf),
    );
    expect(categoryDelete.status).toBe(409);

    const updateTags = await patch(
      superAdminAgent,
      superAdminCsrf,
      `/api/v1/admin/blogs/${blogId}`,
      { tagIds: [] },
    );
    expect(updateTags.status).toBe(200);
    expect(updateTags.body.data.tags).toHaveLength(0);

    const unpublish = await post(
      superAdminAgent,
      superAdminCsrf,
      `/api/v1/admin/blogs/${blogId}/unpublish`,
    );
    expect(unpublish.status).toBe(201);
    await track(
      request(app!.getHttpServer())
        .get(`/api/v1/blogs/${payload.slug}`)
        .expect(404),
    );
  });

  it('validates references, schedules future articles, and publishes due articles once', async () => {
    const category = await post(
      superAdminAgent,
      superAdminCsrf,
      '/api/v1/admin/blog-categories',
      {
        name: `Integration Schedule Category ${runPrefix}`,
        slug: `${runPrefix}-schedule-category`,
      },
    );
    expect(category.status).toBe(201);
    const categoryId = category.body.data.id as string;
    blogCategoryIds.push(categoryId);

    const missingTag = await post(
      superAdminAgent,
      superAdminCsrf,
      '/api/v1/admin/blogs',
      blogPayload('missing-tag', categoryId, [randomUUID()]),
    );
    expect(missingTag.status).toBe(400);

    const missingMedia = await post(
      superAdminAgent,
      superAdminCsrf,
      '/api/v1/admin/blogs',
      blogPayload('missing-media', categoryId, [], randomUUID()),
    );
    expect(missingMedia.status).toBe(400);

    const payload = blogPayload('schedule', categoryId, []);
    const created = await post(
      superAdminAgent,
      superAdminCsrf,
      '/api/v1/admin/blogs',
      payload,
    );
    expect(created.status).toBe(201);
    const id = created.body.data.id as string;
    blogIds.push(id);

    const pastSchedule = await post(
      superAdminAgent,
      superAdminCsrf,
      `/api/v1/admin/blogs/${id}/schedule`,
      { scheduledAt: new Date(Date.now() - 60_000).toISOString() },
    );
    expect(pastSchedule.status).toBe(400);

    const futureAt = new Date(Date.now() + 60_000).toISOString();
    const scheduled = await post(
      superAdminAgent,
      superAdminCsrf,
      `/api/v1/admin/blogs/${id}/schedule`,
      { scheduledAt: futureAt },
    );
    expect(scheduled.status).toBe(201);
    expect(scheduled.body.data.status).toBe('SCHEDULED');
    expect(scheduled.body.data.scheduledAt).toBe(futureAt);
    expect(
      (await track(
        request(app!.getHttpServer())
          .get(`/api/v1/blogs/${payload.slug}`)
          .expect(404),
      )).status,
    ).toBe(404);

    await prisma.blogPost.update({
      where: { id },
      data: { scheduledAt: new Date(Date.now() - 1000) },
    });
    const [first, second] = await Promise.all([
      blogsService.publishOneDuePost(id),
      blogsService.publishOneDuePost(id),
    ]);
    expect([first, second].filter((result) => result === 'published')).toHaveLength(
      1,
    );
    expect([first, second].filter((result) => result === 'skipped')).toHaveLength(
      1,
    );
    const published = await prisma.blogPost.findUniqueOrThrow({
      where: { id },
      select: { status: true, publishedAt: true, scheduledAt: true },
    });
    expect(published.status).toBe('PUBLISHED');
    expect(published.publishedAt).toBeInstanceOf(Date);
    expect(published.scheduledAt).toBeNull();
    expect(
      await prisma.activityLog.count({
        where: {
          entityId: id,
          action: 'BLOG_POST_PUBLISHED_BY_SCHEDULER',
        },
      }),
    ).toBe(1);

    const publicPost = await track(
      request(app!.getHttpServer())
        .get(`/api/v1/blogs/${payload.slug}`)
        .expect(200),
    );
    expect(publicPost.body.data.status).toBe('PUBLISHED');
  });
});

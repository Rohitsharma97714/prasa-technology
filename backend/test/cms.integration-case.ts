import { randomBytes, randomUUID } from 'node:crypto';
import { mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

import * as argon2 from 'argon2';
import cookieParser from 'cookie-parser';
import { ValidationPipe } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import sharp from 'sharp';

import { AppModule } from '../src/app.module';
import { Prisma } from '../src/generated/prisma/client';
import type { AdminIdentity } from '../src/common/types/auth.types';
import { requestIdMiddleware } from '../src/common/middleware/request-id.middleware';
import { ARGON2ID_OPTIONS } from '../src/modules/auth/services/password.service';
import { MediaService } from '../src/modules/media/media.service';
import { PrismaService } from '../src/prisma/prisma.service';

const ORIGIN = 'http://localhost:3000';
const PREFIX = `cms-int-${randomUUID().replaceAll('-', '').slice(0, 12)}`;
type Agent = ReturnType<typeof request.agent>;

interface FixtureAdmin extends AdminIdentity {
  password: string;
}

let app: INestApplication | undefined;
let prisma: PrismaService;
let superAdmin: FixtureAdmin;
let editor: FixtureAdmin;
let superAgent: Agent;
let editorAgent: Agent;
let superCsrf: string;
let editorCsrf: string;
const adminIds: string[] = [];
const mediaIds: string[] = [];
const testimonialIds: string[] = [];
const requestIds = new Set<string>();
let verifiedDatabase = false;
type SettingSnapshot = {
  value: Prisma.JsonValue;
  isPublic: boolean;
  updatedBy: string | null;
  updatedAt: Date;
};
const originalSettings = new Map<string, SettingSnapshot | null>();
const touchedSettings = new Set<string>();
const serviceIds: string[] = [];
const projectIds: string[] = [];
const blogIds: string[] = [];
let originalStorageRoot: string | undefined;
let testStorageRoot: string | undefined;

async function track<T extends { headers: Record<string, unknown> }>(
  response: PromiseLike<T>,
): Promise<T> {
  const resolved = await response;
  const id = resolved.headers['x-request-id'];
  if (typeof id === 'string') requestIds.add(id);
  return resolved;
}

async function csrf(agent: Agent): Promise<string> {
  const response = await track(agent.get('/api/v1/auth/csrf-token').expect(200));
  return response.body.data.token as string;
}

async function login(email: string, password: string) {
  const agent = request.agent(app!.getHttpServer());
  const preAuthCsrf = await csrf(agent);
  await track(
    agent
      .post('/api/v1/auth/login')
      .set('Origin', ORIGIN)
      .set('X-CSRF-Token', preAuthCsrf)
      .set('X-Forwarded-For', randomUUID())
      .send({ email, password })
      .expect(200),
  );
  return { agent, csrf: await csrf(agent) };
}

async function createAdmin(label: string, roleName: 'SUPER_ADMIN' | 'EDITOR') {
  const role = await prisma.role.findUniqueOrThrow({
    where: { name: roleName },
    include: { rolePermissions: { include: { permission: true } } },
  });
  const password = `T!${randomBytes(24).toString('base64url')}z9`;
  const created = await prisma.admin.create({
    data: {
      fullName: `CMS integration ${label}`,
      email: `${PREFIX}-${label}@example.test`,
      passwordHash: await argon2.hash(password, ARGON2ID_OPTIONS),
      roleId: role.id,
      isActive: true,
    },
    select: { id: true, fullName: true, email: true },
  });
  adminIds.push(created.id);
  return {
    ...created,
    password,
    role: roleName,
    permissions: role.rolePermissions.map(({ permission }) => permission.code),
  };
}

async function uploadImage(
  visibility: 'PUBLIC' | 'PRIVATE',
  agent: Agent,
  csrfToken: string,
) {
  const image = await sharp({
    create: {
      width: 4,
      height: 4,
      channels: 3,
      background: { r: 12, g: 34, b: 56 },
    },
  })
    .png()
    .toBuffer();
  const response = await track(
    agent
      .post('/api/v1/admin/media/upload')
      .set('Origin', ORIGIN)
      .set('X-CSRF-Token', csrfToken)
      .field('visibility', visibility)
      .field('altText', 'CMS integration image')
      .attach('file', image, { filename: 'fixture.png', contentType: 'image/png' })
      .expect(201),
  );
  const id = response.body.data.id as string;
  mediaIds.push(id);
  return id;
}

beforeAll(async () => {
  originalStorageRoot = process.env.STORAGE_LOCAL_ROOT;
  testStorageRoot = await mkdtemp(path.join(os.tmpdir(), 'prasa-cms-integration-'));
  process.env.STORAGE_LOCAL_ROOT = testStorageRoot;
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

  const database = await prisma.$queryRaw<Array<{ database_name: string }>>`
    SELECT current_database() AS database_name
  `;
  if (database[0]?.database_name !== 'prasa_test') {
    throw new Error('Refusing CMS integration writes outside prasa_test.');
  }
  verifiedDatabase = true;
  for (const key of ['contact_email', 'company_logo_media_id']) {
    originalSettings.set(key, await prisma.websiteSetting.findUnique({
      where: { key },
      select: { value: true, isPublic: true, updatedBy: true, updatedAt: true },
    }));
  }

  superAdmin = await createAdmin('super', 'SUPER_ADMIN');
  editor = await createAdmin('editor', 'EDITOR');
  const [superSession, editorSession] = await Promise.all([
    login(superAdmin.email, superAdmin.password),
    login(editor.email, editor.password),
  ]);
  superAgent = superSession.agent;
  superCsrf = superSession.csrf;
  editorAgent = editorSession.agent;
  editorCsrf = editorSession.csrf;
});

afterAll(async () => {
  try {
    if (verifiedDatabase && prisma) {
      await prisma.testimonial.deleteMany({ where: { id: { in: testimonialIds } } });
      await prisma.service.deleteMany({ where: { id: { in: serviceIds } } });
      await prisma.project.deleteMany({ where: { id: { in: projectIds } } });
      await prisma.blogPost.deleteMany({ where: { id: { in: blogIds } } });
      // Restore the previous setting state before deleting referenced media.
      for (const key of touchedSettings) {
        const original = originalSettings.get(key);
        if (original === null) {
          await prisma.websiteSetting.deleteMany({ where: { key } });
        } else if (original) {
          await prisma.websiteSetting.update({
            where: { key },
            data: {
              ...original,
              value: original.value === null ? Prisma.JsonNull : original.value,
            },
          });
        }
      }
      await prisma.redirect.deleteMany({
        where: { sourcePath: { startsWith: `/${PREFIX}` } },
      });
      const media = app?.get(MediaService);
      if (media && superAdmin) {
        for (const id of mediaIds) {
          if (await prisma.media.findUnique({ where: { id }, select: { id: true } })) {
            await media.delete(id, superAdmin, randomUUID());
          }
        }
      }
      await prisma.activityLog.deleteMany({
        where: {
          OR: [
            ...(requestIds.size ? [{ requestId: { in: [...requestIds] } }] : []),
            ...(adminIds.length ? [{ adminId: { in: adminIds } }] : []),
            ...([...mediaIds, ...testimonialIds, ...serviceIds, ...projectIds, ...blogIds].length
              ? [{ entityId: { in: [...mediaIds, ...testimonialIds, ...serviceIds, ...projectIds, ...blogIds] } }]
              : []),
          ],
        },
      });
      if (adminIds.length) {
        await prisma.session.deleteMany({ where: { adminId: { in: adminIds } } });
        await prisma.admin.deleteMany({ where: { id: { in: adminIds } } });
      }
    }
  } finally {
    await app?.close();
    if (testStorageRoot) await rm(testStorageRoot, { recursive: true, force: true });
    if (originalStorageRoot === undefined) delete process.env.STORAGE_LOCAL_ROOT;
    else process.env.STORAGE_LOCAL_ROOT = originalStorageRoot;
  }
});

describe('Real PostgreSQL CMS integration', () => {
  it('stores private media and only exposes public image metadata and content', async () => {
    const publicId = await uploadImage('PUBLIC', superAgent, superCsrf);
    const privateId = await uploadImage('PRIVATE', superAgent, superCsrf);

    const publicItem = await track(
      request(app!.getHttpServer())
        .get(`/api/v1/media/${publicId}`)
        .expect(200),
    );
    expect(publicItem.body.data.id).toBe(publicId);
    expect(publicItem.body.data.storageKey).toBeUndefined();
    await track(
      request(app!.getHttpServer())
        .get(`/api/v1/media/${publicId}/content`)
        .expect(200),
    );
    await track(
      request(app!.getHttpServer())
        .get(`/api/v1/media/${privateId}`)
        .expect(404),
    );
    await track(
      request(app!.getHttpServer())
        .get(`/api/v1/media/${privateId}/content`)
        .expect(404),
    );
    const publicList = await track(
      request(app!.getHttpServer()).get('/api/v1/media').expect(200),
    );
    expect(publicList.body.data.map((item: { id: string }) => item.id)).toContain(publicId);
    expect(publicList.body.data.map((item: { id: string }) => item.id)).not.toContain(privateId);
    const editorUpload = await track(
      editorAgent
        .post('/api/v1/admin/media/upload')
        .set('Origin', ORIGIN)
        .set('X-CSRF-Token', editorCsrf)
        .attach('file', await sharp({
          create: { width: 1, height: 1, channels: 3, background: '#123456' },
        }).png().toBuffer(), { filename: 'editor.png', contentType: 'image/png' })
        .expect(201),
    );
    mediaIds.push(editorUpload.body.data.id as string);
    const publicUpload = await sharp({
      create: { width: 1, height: 1, channels: 3, background: '#654321' },
    }).png().toBuffer();
    await track(
      editorAgent
        .post('/api/v1/admin/media/upload')
        .set('Origin', ORIGIN)
        .set('X-CSRF-Token', editorCsrf)
        .field('visibility', 'PUBLIC')
        .attach('file', publicUpload, { filename: 'editor-public.png', contentType: 'image/png' })
        .expect(403),
    );
  });

  it('refuses to read or delete media through a different storage provider', async () => {
    const mediaId = await uploadImage('PUBLIC', superAgent, superCsrf);
    const media = await prisma.media.findUniqueOrThrow({ where: { id: mediaId } });
    expect(media.storageProvider).toBe('local');
    await prisma.media.update({ where: { id: mediaId }, data: { storageProvider: 's3' } });
    try {
      await track(request(app!.getHttpServer()).get(`/api/v1/media/${mediaId}/content`).expect(503));
      await track(superAgent.get(`/api/v1/admin/media/${mediaId}/content`).expect(503));
      await track(superAgent.delete(`/api/v1/admin/media/${mediaId}`)
        .set('Origin', ORIGIN).set('X-CSRF-Token', superCsrf).expect(503));
      expect(await prisma.media.findUnique({ where: { id: mediaId } })).not.toBeNull();
    } finally {
      await prisma.media.update({ where: { id: mediaId }, data: { storageProvider: 'local' } });
    }
    await track(request(app!.getHttpServer()).get(`/api/v1/media/${mediaId}/content`).expect(200));
  });

  it('creates testimonials as drafts, sanitizes text, and requires authorized publication', async () => {
    const created = await track(
      superAgent
        .post('/api/v1/admin/testimonials')
        .set('Origin', ORIGIN)
        .set('X-CSRF-Token', superCsrf)
        .send({
          customerName: '<script>bad()</script>Integration Client',
          testimonial: '<b>Verified</b> integration statement.',
          rating: 5,
          displayOrder: 1,
        })
        .expect(201),
    );
    const id = created.body.data.id as string;
    testimonialIds.push(id);
    expect(created.body.data.isApproved).toBe(false);
    expect(created.body.data.isVisible).toBe(false);
    expect(created.body.data.customerName).not.toContain('<');
    const publicList = await track(
      request(app!.getHttpServer())
        .get('/api/v1/testimonials')
        .expect(200),
    );
    expect(publicList.body.data.some((item: { id: string }) => item.id === id)).toBe(false);
    await track(
      editorAgent
        .post(`/api/v1/admin/testimonials/${id}/publish`)
        .set('Origin', ORIGIN)
        .set('X-CSRF-Token', editorCsrf)
        .expect(403),
    );
    await track(
      superAgent
        .post(`/api/v1/admin/testimonials/${id}/publish`)
        .set('Origin', ORIGIN)
        .set('X-CSRF-Token', superCsrf)
        .expect(201),
    );
    const afterPublish = await track(
      request(app!.getHttpServer()).get('/api/v1/testimonials').expect(200),
    );
    expect(afterPublish.body.data.some((item: { id: string }) => item.id === id)).toBe(true);
    expect(afterPublish.body.data.find((item: { id: string }) => item.id === id).createdBy).toBeUndefined();
  });

  it('limits settings to registered values and returns only approved public keys', async () => {
    touchedSettings.add('contact_email');
    await track(
      superAgent
        .patch('/api/v1/admin/settings/contact_email')
        .set('Origin', ORIGIN)
        .set('X-CSRF-Token', superCsrf)
        .send({ value: `${PREFIX}@example.test` })
        .expect(200),
    );
    const publicSettings = await track(
      request(app!.getHttpServer()).get('/api/v1/settings/public').expect(200),
    );
    expect(publicSettings.body.data.data.contact_email).toBe(`${PREFIX}@example.test`);
    expect(publicSettings.body.data.data.smtp_password).toBeUndefined();
    await track(
      editorAgent
        .patch('/api/v1/admin/settings/website_title')
        .set('Origin', ORIGIN)
        .set('X-CSRF-Token', editorCsrf)
        .send({ value: 'Unauthorized title' })
        .expect(403),
    );
    await track(
      superAgent
        .patch('/api/v1/admin/settings/unregistered_private_setting')
        .set('Origin', ORIGIN)
        .set('X-CSRF-Token', superCsrf)
        .send({ value: 'must not persist' })
        .expect(400),
    );
  });

  it('protects logo references including uppercase UUID input and concurrent deletion', async () => {
    const id = await uploadImage('PUBLIC', superAgent, superCsrf);
    touchedSettings.add('company_logo_media_id');
    const setLogo = (value: string | null) => track(
      superAgent.patch('/api/v1/admin/settings/company_logo_media_id')
        .set('Origin', ORIGIN).set('X-CSRF-Token', superCsrf).send({ value }),
    );
    const removeMedia = () => track(
      superAgent.delete(`/api/v1/admin/media/${id}`)
        .set('Origin', ORIGIN).set('X-CSRF-Token', superCsrf),
    );
    expect((await setLogo(id.toUpperCase())).status).toBe(200);
    const logo = await prisma.websiteSetting.findUniqueOrThrow({
      where: { key: 'company_logo_media_id' },
    });
    expect(logo.value).toBe(id);
    await track(
      superAgent.patch(`/api/v1/admin/media/${id}`)
        .set('Origin', ORIGIN).set('X-CSRF-Token', superCsrf)
        .send({ visibility: 'PRIVATE' }).expect(409),
    );
    // Even a no-op visibility field needs the elevated permission.
    await track(
      editorAgent.patch(`/api/v1/admin/media/${id}`)
        .set('Origin', ORIGIN).set('X-CSRF-Token', editorCsrf)
        .send({ visibility: 'PUBLIC' }).expect(403),
    );
    expect((await removeMedia()).status).toBe(409);
    expect((await setLogo(null)).status).toBe(200);
    const [assignment, deletion] = await Promise.all([setLogo(id), removeMedia()]);
    expect([[200, 409], [400, 204]]).toContainEqual([assignment.status, deletion.status]);
    const finalLogo = await prisma.websiteSetting.findUniqueOrThrow({
      where: { key: 'company_logo_media_id' },
    });
    const finalMedia = await prisma.media.findUnique({ where: { id } });
    if (finalLogo.value === id) expect(finalMedia?.visibility).toBe('PUBLIC');
    else expect(finalMedia).toBeNull();
    expect((await setLogo(null)).status).toBe(200);
  });

  it('keeps published services, projects and blogs consistent during simultaneous private-image edits', async () => {
    const publicId = await uploadImage('PUBLIC', superAgent, superCsrf);
    const privateId = await uploadImage('PRIVATE', superAgent, superCsrf);
    const common = {
      title: 'Concurrent media fixture',
      featuredMediaId: publicId,
    };
    const cases = [
      { route: 'services', ids: serviceIds, payload: {
        ...common, slug: `${PREFIX}-service`,
        shortDescription: 'Test summary', description: '<p>Test content.</p>',
      } },
      { route: 'projects', ids: projectIds, payload: {
        ...common, slug: `${PREFIX}-project`,
        shortDescription: 'Test summary', description: '<p>Test content.</p>',
      } },
      { route: 'blogs', ids: blogIds, payload: {
        ...common, slug: `${PREFIX}-blog`,
        content: '<p>Test content.</p>',
      } },
    ];
    for (const { route, ids, payload } of cases) {
      const created = await track(
        superAgent.post(`/api/v1/admin/${route}`)
          .set('Origin', ORIGIN).set('X-CSRF-Token', superCsrf)
          .send(payload).expect(201),
      );
      const id = created.body.data.id as string;
      ids.push(id);
      const [publication, edit] = await Promise.all([
        track(superAgent.post(`/api/v1/admin/${route}/${id}/publish`)
          .set('Origin', ORIGIN).set('X-CSRF-Token', superCsrf)),
        track(superAgent.patch(`/api/v1/admin/${route}/${id}`)
          .set('Origin', ORIGIN).set('X-CSRF-Token', superCsrf)
          .send({ featuredMediaId: privateId })),
      ]);
      expect([[201, 400], [400, 200]]).toContainEqual([publication.status, edit.status]);
      const final = await track(
        superAgent.get(`/api/v1/admin/${route}/${id}`).expect(200),
      );
      if (final.body.data.status === 'PUBLISHED') {
        expect(final.body.data.featuredMediaId).toBe(publicId);
      } else {
        expect(final.body.data.status).toBe('DRAFT');
        expect(final.body.data.featuredMediaId).toBe(privateId);
      }
    }
  });

  it('guards published testimonial avatars against hiding or deletion', async () => {
    const avatar = await uploadImage('PUBLIC', superAgent, superCsrf);
    const created = await track(
      superAgent.post('/api/v1/admin/testimonials')
        .set('Origin', ORIGIN).set('X-CSRF-Token', superCsrf)
        .send({
          customerName: 'Test-only customer',
          testimonial: 'Test-only content',
          avatarMediaId: avatar,
        }).expect(201),
    );
    const id = created.body.data.id as string;
    testimonialIds.push(id);
    await track(superAgent.post(`/api/v1/admin/testimonials/${id}/publish`)
      .set('Origin', ORIGIN).set('X-CSRF-Token', superCsrf).expect(201));
    await track(superAgent.patch(`/api/v1/admin/media/${avatar}`)
      .set('Origin', ORIGIN).set('X-CSRF-Token', superCsrf)
      .send({ visibility: 'PRIVATE' }).expect(409));
    await track(superAgent.delete(`/api/v1/admin/media/${avatar}`)
      .set('Origin', ORIGIN).set('X-CSRF-Token', superCsrf).expect(409));
    await track(superAgent.post(`/api/v1/admin/testimonials/${id}/unpublish`)
      .set('Origin', ORIGIN).set('X-CSRF-Token', superCsrf).expect(201));
    await track(superAgent.patch(`/api/v1/admin/media/${avatar}`)
      .set('Origin', ORIGIN).set('X-CSRF-Token', superCsrf)
      .send({ visibility: 'PRIVATE' }).expect(200));
    await track(superAgent.post(`/api/v1/admin/testimonials/${id}/publish`)
      .set('Origin', ORIGIN).set('X-CSRF-Token', superCsrf).expect(400));
  });

  it('resolves redirect chains and rejects cycles using PostgreSQL-backed writes', async () => {
    const first = `/${PREFIX}-first`;
    const second = `/${PREFIX}-second`;
    const final = `/${PREFIX}-final`;
    for (const [sourcePath, destinationPath] of [
      [first, second],
      [second, final],
    ]) {
      const created = await track(
        superAgent
          .post('/api/v1/admin/redirects')
          .set('Origin', ORIGIN)
          .set('X-CSRF-Token', superCsrf)
          .send({ sourcePath, destinationPath }),
      );
      if (created.status !== 201) {
        throw new Error(`Redirect creation failed: ${JSON.stringify(created.body)}`);
      }
    }
    const resolved = await track(
      request(app!.getHttpServer())
        .get(`/api/v1/redirects/resolve?path=${encodeURIComponent(first)}`)
        .expect(200),
    );
    expect(resolved.body.data).toEqual({ destinationPath: final, statusCode: 301 });

    const cycleStart = `/${PREFIX}-cycle-a`;
    const cycleEnd = `/${PREFIX}-cycle-b`;
    await track(
      superAgent
        .post('/api/v1/admin/redirects')
        .set('Origin', ORIGIN)
        .set('X-CSRF-Token', superCsrf)
        .send({ sourcePath: cycleStart, destinationPath: cycleEnd })
        .expect(201),
    );
    await track(
      superAgent
        .post('/api/v1/admin/redirects')
        .set('Origin', ORIGIN)
        .set('X-CSRF-Token', superCsrf)
        .send({ sourcePath: cycleEnd, destinationPath: cycleStart })
        .expect(409),
    );
  });
});

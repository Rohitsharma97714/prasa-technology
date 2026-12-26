import { mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { Readable } from 'node:stream';

import cookieParser from 'cookie-parser';
import { ValidationPipe } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';

import { AppModule } from '../src/app.module';
import type { AuthenticatedContext, AdminIdentity } from '../src/common/types/auth.types';
import { requestIdMiddleware } from '../src/common/middleware/request-id.middleware';
import { CsrfService } from '../src/common/services/csrf.service';
import { RedirectsService } from '../src/modules/redirects/redirects.service';
import { MediaService } from '../src/modules/media/media.service';
import { SettingsService } from '../src/modules/settings/settings.service';
import { TestimonialsService } from '../src/modules/testimonials/testimonials.service';
import { SessionService } from '../src/modules/auth/services/session.service';
import { PrismaService } from '../src/prisma/prisma.service';

const SESSION_COOKIE = 'prasa_admin_session';
const ORIGIN = 'http://localhost:3000';

const SUPER_ADMIN: AdminIdentity = {
  id: '00000000-0000-4000-8000-000000000001',
  fullName: 'Test Super Admin',
  email: 'super-admin@example.test',
  role: 'SUPER_ADMIN',
  permissions: [
    'media.upload',
    'media.update',
    'media.delete',
    'testimonials.manage',
    'settings.manage',
    'redirects.manage',
  ],
};

const EDITOR: AdminIdentity = {
  id: '00000000-0000-4000-8000-000000000002',
  fullName: 'Test Editor',
  email: 'editor@example.test',
  role: 'EDITOR',
  permissions: ['media.upload', 'media.update'],
};

function contextFor(admin: AdminIdentity, tokenHash: string): AuthenticatedContext {
  return {
    admin,
    session: {
      id: `session-${admin.role}`,
      tokenHash,
    },
  };
}

export async function createCmsE2eHarness() {
  const previousStorageRoot = process.env.STORAGE_LOCAL_ROOT;
  const storageRoot = await mkdtemp(path.join(os.tmpdir(), 'prasa-cms-e2e-'));
  process.env.STORAGE_LOCAL_ROOT = storageRoot;

  const sessionContexts = new Map<string, AuthenticatedContext>([
    ['super-session', contextFor(SUPER_ADMIN, 'super-session-hash')],
    ['editor-session', contextFor(EDITOR, 'editor-session-hash')],
  ]);
  const sessionMock = {
    resolve: jest.fn(async (token: string) => sessionContexts.get(token) ?? null),
  };
  const prismaMock = {
    $connect: jest.fn(),
    $disconnect: jest.fn(),
    $queryRaw: jest.fn().mockResolvedValue([{ '?column?': 1 }]),
  };
  const services = {
    media: {
      listAdmin: jest.fn().mockResolvedValue({ data: [], meta: { page: 1, limit: 20, total: 0, totalPages: 0 } }),
      getAdmin: jest.fn().mockResolvedValue({ id: 'media-public', visibility: 'PUBLIC' }),
      openAdminContent: jest.fn().mockResolvedValue({
        stream: Readable.from(Buffer.from('image-data')),
        id: '00000000-0000-4000-8000-000000000010',
        mimeType: 'image/png',
        sizeBytes: '10',
      }),
      upload: jest.fn().mockResolvedValue({ id: 'media-uploaded', visibility: 'PRIVATE' }),
      update: jest.fn().mockResolvedValue({ id: 'media-public', visibility: 'PUBLIC' }),
      delete: jest.fn().mockResolvedValue(undefined),
      listPublic: jest.fn().mockResolvedValue({ data: [], meta: { page: 1, limit: 20, total: 0, totalPages: 0 } }),
      getPublic: jest.fn().mockResolvedValue({ id: 'media-public', visibility: 'PUBLIC' }),
      openPublicContent: jest.fn().mockResolvedValue({
        stream: Readable.from(Buffer.from('image-data')),
        id: '00000000-0000-4000-8000-000000000011',
        mimeType: 'image/png',
        sizeBytes: '10',
      }),
    },
    testimonials: {
      listPublic: jest.fn().mockResolvedValue({ data: [], meta: { page: 1, limit: 20, total: 0, totalPages: 0 } }),
      listAdmin: jest.fn().mockResolvedValue({ data: [], meta: { page: 1, limit: 20, total: 0, totalPages: 0 } }),
      getAdmin: jest.fn().mockResolvedValue({ id: 'testimonial-1', isApproved: false, isVisible: false }),
      create: jest.fn().mockResolvedValue({ id: 'testimonial-1', isApproved: false, isVisible: false }),
      update: jest.fn().mockResolvedValue({ id: 'testimonial-1', isApproved: false, isVisible: false }),
      publish: jest.fn().mockResolvedValue({ id: 'testimonial-1', isApproved: true, isVisible: true }),
      unpublish: jest.fn().mockResolvedValue({ id: 'testimonial-1', isApproved: true, isVisible: false }),
      delete: jest.fn().mockResolvedValue(undefined),
    },
    settings: {
      listPublic: jest.fn().mockResolvedValue({ data: { company_name: 'Test Company' } }),
      listAdmin: jest.fn().mockResolvedValue({ data: [] }),
      getAdmin: jest.fn().mockResolvedValue({ key: 'company_name', value: 'Test Company' }),
      update: jest.fn().mockResolvedValue({ key: 'company_name', value: 'Test Company' }),
    },
    redirects: {
      resolve: jest.fn().mockResolvedValue({ destinationPath: '/new', statusCode: 301 }),
      list: jest.fn().mockResolvedValue({ data: [], meta: { page: 1, limit: 10, total: 0, totalPages: 0 } }),
      getById: jest.fn().mockResolvedValue({ id: 'redirect-1', sourcePath: '/old', destinationPath: '/new' }),
      create: jest.fn().mockResolvedValue({ id: 'redirect-1', sourcePath: '/old', destinationPath: '/new' }),
      update: jest.fn().mockResolvedValue({ id: 'redirect-1', sourcePath: '/old', destinationPath: '/new' }),
      delete: jest.fn().mockResolvedValue(undefined),
    },
  };

  const moduleRef = await Test.createTestingModule({
    imports: [AppModule],
  })
    .overrideProvider(PrismaService)
    .useValue(prismaMock)
    .overrideProvider(SessionService)
    .useValue(sessionMock)
    .overrideProvider(MediaService)
    .useValue(services.media)
    .overrideProvider(TestimonialsService)
    .useValue(services.testimonials)
    .overrideProvider(SettingsService)
    .useValue(services.settings)
    .overrideProvider(RedirectsService)
    .useValue(services.redirects)
    .compile();

  const app: INestApplication = moduleRef.createNestApplication();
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
  const csrf = app.get(CsrfService);

  return {
    app,
    services,
    admin: {
      cookie: `${SESSION_COOKIE}=super-session`,
      csrf: csrf.tokenForSessionHash('super-session-hash'),
    },
    editor: {
      cookie: `${SESSION_COOKIE}=editor-session`,
      csrf: csrf.tokenForSessionHash('editor-session-hash'),
    },
    origin: ORIGIN,
    async close() {
      await app.close();
      await rm(storageRoot, { recursive: true, force: true });
      if (previousStorageRoot === undefined) delete process.env.STORAGE_LOCAL_ROOT;
      else process.env.STORAGE_LOCAL_ROOT = previousStorageRoot;
    },
  };
}

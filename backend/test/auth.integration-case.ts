import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import path from 'node:path';

import * as argon2 from 'argon2';
import cookieParser from 'cookie-parser';
import { ValidationPipe } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';

import { AppModule } from '../src/app.module';
import { requestIdMiddleware } from '../src/common/middleware/request-id.middleware';
import { ARGON2ID_OPTIONS } from '../src/modules/auth/services/password.service';
import { PasswordService } from '../src/modules/auth/services/password.service';
import { PrismaService } from '../src/prisma/prisma.service';

const FRONTEND_ORIGIN = 'http://localhost:3000';
const TEST_EMAIL_PREFIX = 'prasa-integration-';
const SESSION_COOKIE_NAME = 'prasa_admin_session';
const permissionCodes = [
  'dashboard.read',
  'services.read',
  'services.create',
  'services.update',
  'services.delete',
  'services.publish',
  'projects.read',
  'projects.create',
  'projects.update',
  'projects.delete',
  'projects.publish',
  'blogs.read',
  'blogs.create',
  'blogs.update',
  'blogs.delete',
  'blogs.publish',
  'categories.manage',
  'enquiries.read',
  'enquiries.update',
  'enquiries.delete',
  'media.upload',
  'media.update',
  'media.delete',
  'testimonials.manage',
  'users.manage',
  'roles.manage',
  'settings.manage',
  'audit-logs.read',
  'redirects.manage',
].sort();
const editorPermissionCodes = [
  'dashboard.read',
  'services.read',
  'services.create',
  'services.update',
  'projects.read',
  'projects.create',
  'projects.update',
  'blogs.read',
  'blogs.create',
  'blogs.update',
  'media.upload',
  'media.update',
].sort();
const adminPermissionCodes = permissionCodes
  .filter(
    (code) =>
      ![
        'users.manage',
        'roles.manage',
        'audit-logs.read',
        'enquiries.delete',
      ].includes(code),
  )
  .sort();

type TestAgent = ReturnType<typeof request.agent>;
type TrackedResponse = {
  headers: Record<string, unknown>;
  body: {
    data?: Record<string, unknown>;
    error?: {
      code: string;
      message: string;
      details?: Array<{ field: string; message: string }>;
    };
  };
  status: number;
};

interface AdminFixture {
  id: string;
  email: string;
  password: string;
  passwordHash: string;
  isActive: boolean;
}

let app: INestApplication | undefined;
let prisma: PrismaService;
let bootstrapAdmin: AdminFixture;
let bootstrapPassword: string;
let regularAdmin: AdminFixture;
let inactiveAdmin: AdminFixture;
let outdatedHashAdmin: AdminFixture;
let passwordRaceAdmin: AdminFixture;
let staleLoginRaceAdmin: AdminFixture;
let concurrentChangeAdmin: AdminFixture;
let passwordService: PasswordService;
const fixtureAdminIds: string[] = [];
const requestIds = new Set<string>();
const rawSessionTokens: string[] = [];
const runId = randomUUID().replaceAll('-', '').slice(0, 16);
const emailPrefix = `${TEST_EMAIL_PREFIX}${runId}-`;

function newPassword(): string {
  return `T!${randomBytes(32).toString('base64url')}a9`;
}

function seedProcess(
  credentials: Record<string, string> = {},
): number {
  const env = { ...process.env };
  delete env.ADMIN_FULL_NAME;
  delete env.ADMIN_EMAIL;
  delete env.ADMIN_PASSWORD;
  Object.assign(env, credentials);

  const result = spawnSync(
    process.execPath,
    ['-r', require.resolve('ts-node/register'), 'prisma/seed.ts'],
    {
      cwd: path.resolve(__dirname, '..'),
      env,
      encoding: 'utf8',
    },
  );
  if (result.error) {
    throw new Error('Unable to start the isolated seed process.');
  }
  return result.status ?? 1;
}

async function track<T extends TrackedResponse>(
  response: PromiseLike<T>,
): Promise<T> {
  const resolved = await response;
  const requestId = resolved.headers['x-request-id'];
  if (typeof requestId === 'string') {
    requestIds.add(requestId);
  }
  return resolved;
}

function cookieLines(response: TrackedResponse): string[] {
  const cookies = response.headers['set-cookie'];
  if (Array.isArray(cookies)) {
    return cookies.filter((cookie): cookie is string => typeof cookie === 'string');
  }
  return typeof cookies === 'string' ? [cookies] : [];
}

function cookieValue(response: TrackedResponse, name: string): string {
  const cookie = cookieLines(response).find((line) =>
    line.startsWith(`${name}=`),
  );
  if (!cookie) {
    throw new Error(`Expected ${name} cookie was not set.`);
  }
  const pair = cookie.split(';', 1)[0];
  if (!pair) {
    throw new Error(`Expected ${name} cookie was malformed.`);
  }
  return pair.slice(name.length + 1);
}

function hasSessionCookie(response: TrackedResponse): boolean {
  return cookieLines(response).some((line) =>
    line.startsWith(`${SESSION_COOKIE_NAME}=`),
  );
}

async function issueCsrf(agent: TestAgent): Promise<string> {
  const response = await track(
    agent.get('/api/v1/auth/csrf-token').expect(200),
  );
  expect(response.headers['cache-control']).toBe('no-store');
  return response.body.data?.token as string;
}

async function createAuthenticatedAgent(
  email: string,
  password: string,
  expectedStatus = 200,
): Promise<{ agent: TestAgent; login: TrackedResponse }> {
  const agent = request.agent(app!.getHttpServer());
  const csrfToken = await issueCsrf(agent);
  const login = await track(
    agent
      .post('/api/v1/auth/login')
      .set('Origin', FRONTEND_ORIGIN)
      .set('X-CSRF-Token', csrfToken)
      .send({ email, password }),
  );
  if (login.status !== expectedStatus) {
    throw new Error(
      `Login expected ${expectedStatus}, received ${login.status} (${login.body.error?.code ?? 'unknown'}: ${JSON.stringify(login.body.error?.details ?? login.body.error?.message ?? 'no error details')}).`,
    );
  }
  if (expectedStatus === 200) {
    rawSessionTokens.push(cookieValue(login, SESSION_COOKIE_NAME));
  }
  return { agent, login };
}

async function createAdminFixture(
  label: string,
  roleName: 'ADMIN' | 'EDITOR',
  options: { isActive?: boolean; hash?: string; password?: string } = {},
): Promise<AdminFixture> {
  const role = await prisma.role.findUniqueOrThrow({
    where: { name: roleName },
    select: { id: true },
  });
  const email = `${emailPrefix}${label}@example.test`;
  const password = options.password ?? newPassword();
  const passwordHash =
    options.hash ?? (await argon2.hash(password, ARGON2ID_OPTIONS));
  const admin = await prisma.admin.create({
    data: {
      fullName: `Integration ${label}`,
      email,
      passwordHash,
      roleId: role.id,
      isActive: options.isActive ?? true,
    },
    select: { id: true },
  });
  fixtureAdminIds.push(admin.id);
  return {
    id: admin.id,
    email,
    password,
    passwordHash,
    isActive: options.isActive ?? true,
  };
}

async function cleanPriorIntegrationAdmins(): Promise<void> {
  const previous = await prisma.admin.findMany({
    where: { email: { startsWith: TEST_EMAIL_PREFIX } },
    select: { id: true },
  });
  const ids = previous.map(({ id }) => id);
  if (ids.length === 0) {
    return;
  }

  await prisma.activityLog.deleteMany({
    where: { adminId: { in: ids } },
  });
  await prisma.session.deleteMany({
    where: { adminId: { in: ids } },
  });
  await prisma.admin.deleteMany({
    where: { id: { in: ids } },
  });
}

async function startApplication(): Promise<void> {
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();

  const nextApp = moduleRef.createNestApplication();
  nextApp.setGlobalPrefix('api/v1');
  nextApp.use(requestIdMiddleware);
  nextApp.use(cookieParser());
  nextApp.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  await nextApp.init();

  const nextPrisma = nextApp.get(PrismaService);
  const database = await nextPrisma.$queryRaw<
    Array<{ database_name: string }>
  >`SELECT current_database() AS database_name`;
  if (database[0]?.database_name !== 'prasa_test') {
    await nextApp.close();
    throw new Error('Refusing integration writes outside prasa_test.');
  }

  app = nextApp;
  prisma = nextPrisma;
  passwordService = app.get(PasswordService);
}

async function verifySeedRolesAndPermissions(): Promise<void> {
  const roles = await prisma.role.findMany({
    orderBy: { name: 'asc' },
    select: { id: true, name: true },
  });
  expect(roles.map(({ name }) => name)).toEqual([
    'ADMIN',
    'EDITOR',
    'SUPER_ADMIN',
  ]);
  expect(await prisma.permission.count()).toBe(29);
  const codes = await prisma.permission.findMany({
    orderBy: { code: 'asc' },
    select: { code: true },
  });
  expect(codes.map(({ code }) => code)).toEqual(permissionCodes);

  const expectedByRole: Record<string, string[]> = {
    SUPER_ADMIN: permissionCodes,
    ADMIN: adminPermissionCodes,
    EDITOR: editorPermissionCodes,
  };
  for (const role of roles) {
    const mappings = await prisma.rolePermission.findMany({
      where: { roleId: role.id },
      select: { permission: { select: { code: true } } },
    });
    expect(
      mappings.map(({ permission }) => permission.code).sort(),
    ).toEqual(expectedByRole[role.name]);
  }
}

beforeAll(async () => {
  await startApplication();
  await cleanPriorIntegrationAdmins();
  if ((await prisma.admin.count()) !== 0) {
    throw new Error(
      'prasa_test contains non-integration administrator records; refusing to seed.',
    );
  }

  if (seedProcess() !== 0) {
    throw new Error('Seed without administrator credentials failed.');
  }
  expect(await prisma.admin.count()).toBe(0);
  await verifySeedRolesAndPermissions();

  const initialPassword = newPassword();
  const initialEmail = `${TEST_EMAIL_PREFIX}bootstrap@example.test`;
  const initialCredentials = {
    ADMIN_FULL_NAME: 'Isolated Integration Super Admin',
    ADMIN_EMAIL: initialEmail,
    ADMIN_PASSWORD: initialPassword,
  };
  if (seedProcess(initialCredentials) !== 0) {
    throw new Error('Isolated bootstrap seed failed.');
  }
  const initialAdmin = await prisma.admin.findUniqueOrThrow({
    where: { email: initialEmail },
    select: { id: true, passwordHash: true, isActive: true },
  });
  fixtureAdminIds.push(initialAdmin.id);
  if (
    !initialAdmin.passwordHash.startsWith('$argon2id$') ||
    !(await argon2.verify(initialAdmin.passwordHash, initialPassword))
  ) {
    throw new Error('Seeded administrator password hash verification failed.');
  }

  const repeatedPassword = newPassword();
  const repeatedHash = await argon2.hash(repeatedPassword, ARGON2ID_OPTIONS);
  await prisma.admin.update({
    where: { id: initialAdmin.id },
    data: { passwordHash: repeatedHash },
  });
  const countsBeforeRepeat = {
    roles: await prisma.role.count(),
    permissions: await prisma.permission.count(),
    rolePermissions: await prisma.rolePermission.count(),
    services: await prisma.service.count(),
    settings: await prisma.websiteSetting.count(),
  };
  if (seedProcess(initialCredentials) !== 0) {
    throw new Error('Repeated isolated seed failed.');
  }
  const afterRepeat = await prisma.admin.findUniqueOrThrow({
    where: { id: initialAdmin.id },
    select: { passwordHash: true },
  });
  if (afterRepeat.passwordHash !== repeatedHash) {
    throw new Error('Repeated seed overwrote the administrator password.');
  }
  expect({
    roles: await prisma.role.count(),
    permissions: await prisma.permission.count(),
    rolePermissions: await prisma.rolePermission.count(),
    services: await prisma.service.count(),
    settings: await prisma.websiteSetting.count(),
  }).toEqual(countsBeforeRepeat);

  const secondCredentials = {
    ADMIN_FULL_NAME: 'Unexpected Second Integration Admin',
    ADMIN_EMAIL: `${TEST_EMAIL_PREFIX}second-bootstrap@example.test`,
    ADMIN_PASSWORD: newPassword(),
  };
  expect(seedProcess(secondCredentials)).not.toBe(0);
  expect(await prisma.admin.count()).toBe(1);
  await verifySeedRolesAndPermissions();

  bootstrapPassword = repeatedPassword;
  bootstrapAdmin = {
    id: initialAdmin.id,
    email: initialEmail,
    password: repeatedPassword,
    passwordHash: repeatedHash,
    isActive: initialAdmin.isActive,
  };

  regularAdmin = await createAdminFixture('regular-admin', 'ADMIN');
  inactiveAdmin = await createAdminFixture('inactive-admin', 'ADMIN', {
    isActive: false,
  });
  const outdatedPassword = newPassword();
  const outdatedHash = await argon2.hash(outdatedPassword, {
    ...ARGON2ID_OPTIONS,
    memoryCost: 1_024,
    timeCost: 1,
  });
  outdatedHashAdmin = await createAdminFixture('outdated-hash-admin', 'ADMIN', {
    hash: outdatedHash,
    password: outdatedPassword,
  });
  passwordRaceAdmin = await createAdminFixture('password-race-admin', 'ADMIN');
  staleLoginRaceAdmin = await createAdminFixture(
    'stale-login-race-admin',
    'ADMIN',
  );
  concurrentChangeAdmin = await createAdminFixture(
    'concurrent-change-admin',
    'ADMIN',
  );
});

beforeEach(async () => {
  await app?.close();
  app = undefined;
  await startApplication();
});

afterAll(async () => {
  if (prisma) {
    if (requestIds.size > 0) {
      await prisma.activityLog.deleteMany({
        where: { requestId: { in: [...requestIds] } },
      });
    }
    if (fixtureAdminIds.length > 0) {
      await prisma.session.deleteMany({
        where: { adminId: { in: fixtureAdminIds } },
      });
      await prisma.activityLog.deleteMany({
        where: { adminId: { in: fixtureAdminIds } },
      });
      await prisma.admin.deleteMany({
        where: { id: { in: fixtureAdminIds } },
      });
    }
  }
  await app?.close();
});

describe('Real PostgreSQL authentication integration', () => {
  it('seeds the documented roles and permissions without default credentials', async () => {
    expect(await prisma.admin.count()).toBe(7);
    await verifySeedRolesAndPermissions();
    expect(bootstrapAdmin.passwordHash.startsWith('$argon2id$')).toBe(true);
    expect(await argon2.verify(bootstrapAdmin.passwordHash, bootstrapPassword)).toBe(
      true,
    );
  });

  it('creates a hashed database session and serves private profile data without caching', async () => {
    expect(
      await prisma.session.count({ where: { adminId: bootstrapAdmin.id } }),
    ).toBe(0);
    const agent = request.agent(app!.getHttpServer());
    const preAuthResponse = await track(
      agent.get('/api/v1/auth/csrf-token').expect(200),
    );
    const csrfToken = preAuthResponse.body.data?.token as string;
    const nonce = cookieValue(preAuthResponse, 'prasa_pre_auth_csrf');
    const login = await track(
      agent
        .post('/api/v1/auth/login')
        .set('Origin', FRONTEND_ORIGIN)
        .set('X-CSRF-Token', csrfToken)
        .send({ email: bootstrapAdmin.email, password: bootstrapAdmin.password })
        .expect(200),
    );

    expect(login.headers['cache-control']).toBe('no-store');
    expect(login.body.data.email).toBe(bootstrapAdmin.email);
    expect(login.body.data.role).toBe('SUPER_ADMIN');
    expect(JSON.stringify(login.body).includes(bootstrapAdmin.password)).toBe(
      false,
    );
    expect(hasSessionCookie(login)).toBe(true);

    const sessionCookie = cookieLines(login).find((line) =>
      line.startsWith(`${SESSION_COOKIE_NAME}=`),
    );
    expect(typeof sessionCookie).toBe('string');
    expect(sessionCookie?.includes('; HttpOnly')).toBe(true);
    expect(sessionCookie?.includes('; SameSite=Lax')).toBe(true);
    expect(sessionCookie?.includes('; Path=/')).toBe(true);
    expect(sessionCookie?.includes('; Domain=')).toBe(false);
    const rawToken = cookieValue(login, SESSION_COOKIE_NAME);
    rawSessionTokens.push(rawToken);
    expect(rawToken !== nonce).toBe(true);
    expect(JSON.stringify(login.body).includes(rawToken)).toBe(false);

    const tokenHash = createHash('sha256').update(rawToken).digest('hex');
    const session = await prisma.session.findUnique({
      where: { tokenHash },
    });
    expect(Boolean(session)).toBe(true);
    expect(session?.tokenHash === rawToken).toBe(false);
    expect(session && 'token' in session).toBe(false);

    const profile = await track(
      agent.get('/api/v1/auth/profile').expect(200),
    );
    expect(profile.headers['cache-control']).toBe('no-store');
    expect(profile.body.data?.email).toBe(bootstrapAdmin.email);
  });

  it('rejects invalid and inactive credentials without changing stored hashes', async () => {
    const wrongAgent = request.agent(app!.getHttpServer());
    const wrongCsrf = await issueCsrf(wrongAgent);
    const wrongPassword = await track(
      wrongAgent
        .post('/api/v1/auth/login')
        .set('Origin', FRONTEND_ORIGIN)
        .set('X-CSRF-Token', wrongCsrf)
        .send({
          email: bootstrapAdmin.email,
          password: newPassword(),
        }),
    );
    expect(wrongPassword.status).toBe(401);
    expect(wrongPassword.headers['cache-control']).toBe('no-store');

    const unknownAgent = request.agent(app!.getHttpServer());
    const unknownCsrf = await issueCsrf(unknownAgent);
    const unknown = await track(
      unknownAgent
        .post('/api/v1/auth/login')
        .set('Origin', FRONTEND_ORIGIN)
        .set('X-CSRF-Token', unknownCsrf)
        .send({
          email: `${emailPrefix}unknown@example.test`,
          password: newPassword(),
        }),
    );
    expect(unknown.status).toBe(401);
    expect(unknown.body.error).toEqual(wrongPassword.body.error);

    const inactiveAgent = request.agent(app!.getHttpServer());
    const inactiveCsrf = await issueCsrf(inactiveAgent);
    const inactive = await track(
      inactiveAgent
        .post('/api/v1/auth/login')
        .set('Origin', FRONTEND_ORIGIN)
        .set('X-CSRF-Token', inactiveCsrf)
        .send({
          email: inactiveAdmin.email,
          password: inactiveAdmin.password,
        }),
    );
    if (inactive.status !== 401) {
      throw new Error(
        `Inactive login returned ${inactive.status} (${inactive.body.error?.code ?? 'unknown'}: ${JSON.stringify(inactive.body.error?.details ?? inactive.body.error?.message ?? 'no error details')}).`,
      );
    }
    const inactiveAfter = await prisma.admin.findUniqueOrThrow({
      where: { id: inactiveAdmin.id },
      select: { passwordHash: true, isActive: true },
    });
    expect(inactiveAfter.passwordHash === inactiveAdmin.passwordHash).toBe(true);
    expect(inactiveAfter.isActive).toBe(false);

    expect(passwordService.needsUpgrade(outdatedHashAdmin.passwordHash)).toBe(
      true,
    );
    const outdatedAgent = request.agent(app!.getHttpServer());
    const outdatedCsrf = await issueCsrf(outdatedAgent);
    const outdatedFailure = await track(
      outdatedAgent
        .post('/api/v1/auth/login')
        .set('Origin', FRONTEND_ORIGIN)
        .set('X-CSRF-Token', outdatedCsrf)
        .send({
          email: outdatedHashAdmin.email,
          password: newPassword(),
        }),
    );
    expect(outdatedFailure.status).toBe(401);
    const hashAfterFailure = await prisma.admin.findUniqueOrThrow({
      where: { id: outdatedHashAdmin.id },
      select: { passwordHash: true },
    });
    expect(hashAfterFailure.passwordHash === outdatedHashAdmin.passwordHash).toBe(
      true,
    );
  });

  it('enforces login CSRF, mutation CSRF, trusted origins and session-bound tokens', async () => {
    const preAuthAgent = request.agent(app!.getHttpServer());
    const preAuthCsrf = await issueCsrf(preAuthAgent);
    const untrustedLogin = await track(
      preAuthAgent
        .post('/api/v1/auth/login')
        .set('Origin', 'https://untrusted.example.test')
        .set('X-CSRF-Token', preAuthCsrf)
        .send({
          email: regularAdmin.email,
          password: regularAdmin.password,
        }),
    );
    expect(untrustedLogin.status).toBe(403);

    const first = await createAuthenticatedAgent(
      regularAdmin.email,
      regularAdmin.password,
    );
    const second = await createAuthenticatedAgent(
      regularAdmin.email,
      regularAdmin.password,
    );
    expect(first.login.status).toBe(200);
    expect(second.login.status).toBe(200);
    const firstCsrf = await issueCsrf(first.agent);
    const secondCsrf = await issueCsrf(second.agent);
    expect(firstCsrf !== secondCsrf).toBe(true);

    const missingCsrf = await track(
      first.agent
        .patch('/api/v1/auth/profile')
        .set('Origin', FRONTEND_ORIGIN)
        .send({ fullName: 'Must Not Update' }),
    );
    expect(missingCsrf.status).toBe(403);
    const missingOrigin = await track(
      first.agent
        .patch('/api/v1/auth/profile')
        .set('X-CSRF-Token', firstCsrf)
        .send({ fullName: 'Must Not Update' }),
    );
    expect(missingOrigin.status).toBe(403);
    const crossSessionToken = await track(
      second.agent
        .patch('/api/v1/auth/profile')
        .set('Origin', FRONTEND_ORIGIN)
        .set('X-CSRF-Token', firstCsrf)
        .send({ fullName: 'Must Not Update' }),
    );
    expect(crossSessionToken.status).toBe(403);
    const untrustedMutation = await track(
      first.agent
        .patch('/api/v1/auth/profile')
        .set('Origin', 'https://untrusted.example.test')
        .set('X-CSRF-Token', firstCsrf)
        .send({ fullName: 'Must Not Update' }),
    );
    expect(untrustedMutation.status).toBe(403);

    const changedProfile = await track(
      first.agent
        .patch('/api/v1/auth/profile')
        .set('Origin', FRONTEND_ORIGIN)
        .set('X-CSRF-Token', firstCsrf)
        .send({ fullName: 'Integration Profile Updated' })
        .expect(200),
    );
    expect(changedProfile.body.data?.fullName).toBe(
      'Integration Profile Updated',
    );
    expect(changedProfile.headers['cache-control']).toBe('no-store');

    const forbiddenField = await track(
      first.agent
        .patch('/api/v1/auth/profile')
        .set('Origin', FRONTEND_ORIGIN)
        .set('X-CSRF-Token', firstCsrf)
        .send({ fullName: 'Must Not Update', role: 'SUPER_ADMIN' }),
    );
    expect(forbiddenField.status).toBe(400);
    const inactiveField = await track(
      first.agent
        .patch('/api/v1/auth/profile')
        .set('Origin', FRONTEND_ORIGIN)
        .set('X-CSRF-Token', firstCsrf)
        .send({ isActive: false }),
    );
    expect(inactiveField.status).toBe(400);

    const profile = await prisma.admin.findUniqueOrThrow({
      where: { id: regularAdmin.id },
      select: { fullName: true, isActive: true, role: { select: { name: true } } },
    });
    expect(profile.fullName).toBe('Integration Profile Updated');
    expect(profile.role.name).toBe('ADMIN');
    expect(profile.isActive).toBe(true);
  });

  it('resolves current role permissions from PostgreSQL on every request', async () => {
    const { agent, login } = await createAuthenticatedAgent(
      regularAdmin.email,
      regularAdmin.password,
    );
    expect(login.status).toBe(200);
    const before = await track(
      agent.get('/api/v1/auth/profile').expect(200),
    );
    expect(before.body.data?.permissions).toContain('blogs.read');
    expect(before.body.data?.permissions).not.toContain('enquiries.delete');

    const role = await prisma.role.findUniqueOrThrow({
      where: { name: 'ADMIN' },
      select: { id: true },
    });
    const permission = await prisma.permission.findUniqueOrThrow({
      where: { code: 'blogs.read' },
      select: { id: true },
    });
    const mapping = await prisma.rolePermission.findUnique({
      where: {
        roleId_permissionId: {
          roleId: role.id,
          permissionId: permission.id,
        },
      },
    });
    expect(Boolean(mapping)).toBe(true);
    await prisma.rolePermission.delete({
      where: {
        roleId_permissionId: {
          roleId: role.id,
          permissionId: permission.id,
        },
      },
    });
    try {
      const after = await track(
        agent.get('/api/v1/auth/profile').expect(200),
      );
      expect(after.body.data?.permissions).not.toContain('blogs.read');
    } finally {
      await prisma.rolePermission.create({
        data: { roleId: role.id, permissionId: permission.id },
      });
    }
  });

  it('rejects missing sessions and enforces idle and absolute expiration', async () => {
    const unauthenticated = await track(
      request(app!.getHttpServer()).get('/api/v1/auth/profile'),
    );
    expect(unauthenticated.status).toBe(401);
    expect(unauthenticated.headers['cache-control']).toBe('no-store');

    const idle = await createAuthenticatedAgent(
      regularAdmin.email,
      regularAdmin.password,
    );
    const idleToken = cookieValue(idle.login, SESSION_COOKIE_NAME);
    const idleHash = createHash('sha256').update(idleToken).digest('hex');
    const idleSession = await prisma.session.findUniqueOrThrow({
      where: { tokenHash: idleHash },
      select: { id: true },
    });
    await prisma.session.update({
      where: { id: idleSession.id },
      data: { lastSeenAt: new Date(Date.now() - 31 * 60 * 1000) },
    });
    const idleResponse = await track(
      idle.agent.get('/api/v1/auth/profile'),
    );
    expect(idleResponse.status).toBe(401);
    expect(
      Boolean(
        (await prisma.session.findUniqueOrThrow({
          where: { id: idleSession.id },
          select: { revokedAt: true },
        })).revokedAt,
      ),
    ).toBe(true);

    const absolute = await createAuthenticatedAgent(
      regularAdmin.email,
      regularAdmin.password,
    );
    const absoluteToken = cookieValue(absolute.login, SESSION_COOKIE_NAME);
    const absoluteHash = createHash('sha256')
      .update(absoluteToken)
      .digest('hex');
    const absoluteSession = await prisma.session.findUniqueOrThrow({
      where: { tokenHash: absoluteHash },
      select: { id: true },
    });
    await prisma.session.update({
      where: { id: absoluteSession.id },
      data: {
        createdAt: new Date(Date.now() - 9 * 60 * 60 * 1000),
        expiresAt: new Date(Date.now() + 60 * 60 * 1000),
        lastSeenAt: new Date(),
      },
    });
    const absoluteResponse = await track(
      absolute.agent.get('/api/v1/auth/profile'),
    );
    expect(absoluteResponse.status).toBe(401);
  });

  it('handles concurrent session activity updates and logout revocation', async () => {
    const { agent, login } = await createAuthenticatedAgent(
      regularAdmin.email,
      regularAdmin.password,
    );
    const token = cookieValue(login, SESSION_COOKIE_NAME);
    const hash = createHash('sha256').update(token).digest('hex');
    const session = await prisma.session.findUniqueOrThrow({
      where: { tokenHash: hash },
      select: { id: true },
    });
    await prisma.session.update({
      where: { id: session.id },
      data: { lastSeenAt: new Date(Date.now() - 6 * 60 * 1000) },
    });

    const [first, second] = await Promise.all([
      track(agent.get('/api/v1/auth/profile')),
      track(agent.get('/api/v1/auth/profile')),
    ]);
    expect(first.status).toBe(200);
    expect(second.status).toBe(200);
    const touched = await prisma.session.findUniqueOrThrow({
      where: { id: session.id },
      select: { lastSeenAt: true },
    });
    expect(touched.lastSeenAt?.getTime()).toBeGreaterThan(
      Date.now() - 60 * 1000,
    );

    const csrfToken = await issueCsrf(agent);
    const logout = await track(
      agent
        .post('/api/v1/auth/logout')
        .set('Origin', FRONTEND_ORIGIN)
        .set('X-CSRF-Token', csrfToken)
        .expect(204),
    );
    expect(logout.headers['cache-control']).toBe('no-store');
    const revoked = await prisma.session.findUniqueOrThrow({
      where: { id: session.id },
      select: { revokedAt: true },
    });
    expect(Boolean(revoked.revokedAt)).toBe(true);
  });

  it('revokes sessions on password change and rejects the old password', async () => {
    const first = await createAuthenticatedAgent(
      passwordRaceAdmin.email,
      passwordRaceAdmin.password,
    );
    const second = await createAuthenticatedAgent(
      passwordRaceAdmin.email,
      passwordRaceAdmin.password,
    );
    const csrfToken = await issueCsrf(first.agent);
    const newValue = newPassword();
    const changed = await track(
      first.agent
        .post('/api/v1/auth/change-password')
        .set('Origin', FRONTEND_ORIGIN)
        .set('X-CSRF-Token', csrfToken)
        .send({
          currentPassword: passwordRaceAdmin.password,
          newPassword: newValue,
        })
        .expect(204),
    );
    expect(changed.headers['cache-control']).toBe('no-store');
    const sessions = await prisma.session.findMany({
      where: { adminId: passwordRaceAdmin.id },
      select: { revokedAt: true },
    });
    expect(sessions.length).toBe(2);
    expect(sessions.every(({ revokedAt }) => revokedAt !== null)).toBe(true);
    expect((await track(second.agent.get('/api/v1/auth/profile'))).status).toBe(
      401,
    );

    const oldLogin = await createAuthenticatedAgent(
      passwordRaceAdmin.email,
      passwordRaceAdmin.password,
      401,
    );
    expect(oldLogin.login.status).toBe(401);
    const newLogin = await createAuthenticatedAgent(
      passwordRaceAdmin.email,
      newValue,
    );
    expect(newLogin.login.status).toBe(200);
  });

  it('does not allow a concurrent stale login to survive a password change', async () => {
    const current = await createAuthenticatedAgent(
      staleLoginRaceAdmin.email,
      staleLoginRaceAdmin.password,
    );
    expect(current.login.status).toBe(200);
    const changeCsrf = await issueCsrf(current.agent);
    const loginAgent = request.agent(app!.getHttpServer());
    const loginCsrf = await issueCsrf(loginAgent);
    const newValue = newPassword();

    const [loginResult, changeResult] = await Promise.all([
      track(
        loginAgent
          .post('/api/v1/auth/login')
          .set('Origin', FRONTEND_ORIGIN)
          .set('X-CSRF-Token', loginCsrf)
          .send({
            email: staleLoginRaceAdmin.email,
            password: staleLoginRaceAdmin.password,
          }),
      ),
      track(
        current.agent
          .post('/api/v1/auth/change-password')
          .set('Origin', FRONTEND_ORIGIN)
          .set('X-CSRF-Token', changeCsrf)
          .send({
            currentPassword: staleLoginRaceAdmin.password,
            newPassword: newValue,
          }),
      ),
    ]);

    expect(changeResult.status).toBe(204);
    expect([200, 401]).toContain(loginResult.status);
    if (loginResult.status === 200) {
      const token = cookieValue(loginResult, SESSION_COOKIE_NAME);
      rawSessionTokens.push(token);
      const tokenHash = createHash('sha256').update(token).digest('hex');
      const racedSession = await prisma.session.findUniqueOrThrow({
        where: { tokenHash },
        select: { revokedAt: true },
      });
      expect(Boolean(racedSession.revokedAt)).toBe(true);
    }

    const oldLogin = await createAuthenticatedAgent(
      staleLoginRaceAdmin.email,
      staleLoginRaceAdmin.password,
      401,
    );
    const newLogin = await createAuthenticatedAgent(
      staleLoginRaceAdmin.email,
      newValue,
    );
    expect(oldLogin.login.status).toBe(401);
    expect(newLogin.login.status).toBe(200);
  });

  it('allows at most one concurrent password change using the same current password', async () => {
    const first = await createAuthenticatedAgent(
      concurrentChangeAdmin.email,
      concurrentChangeAdmin.password,
    );
    const second = await createAuthenticatedAgent(
      concurrentChangeAdmin.email,
      concurrentChangeAdmin.password,
    );
    const firstCsrf = await issueCsrf(first.agent);
    const secondCsrf = await issueCsrf(second.agent);
    const firstNewPassword = newPassword();
    const secondNewPassword = newPassword();

    const results = await Promise.all([
      track(
        first.agent
          .post('/api/v1/auth/change-password')
          .set('Origin', FRONTEND_ORIGIN)
          .set('X-CSRF-Token', firstCsrf)
          .send({
            currentPassword: concurrentChangeAdmin.password,
            newPassword: firstNewPassword,
          }),
      ),
      track(
        second.agent
          .post('/api/v1/auth/change-password')
          .set('Origin', FRONTEND_ORIGIN)
          .set('X-CSRF-Token', secondCsrf)
          .send({
            currentPassword: concurrentChangeAdmin.password,
            newPassword: secondNewPassword,
          }),
      ),
    ]);
    expect(results.map(({ status }) => status).sort()).toEqual([204, 401]);

    const stored = await prisma.admin.findUniqueOrThrow({
      where: { id: concurrentChangeAdmin.id },
      select: { passwordHash: true },
    });
    const acceptsFirst = await argon2.verify(
      stored.passwordHash,
      firstNewPassword,
    );
    const acceptsSecond = await argon2.verify(
      stored.passwordHash,
      secondNewPassword,
    );
    expect(Number(acceptsFirst) + Number(acceptsSecond)).toBe(1);
    expect(
      await argon2.verify(stored.passwordHash, concurrentChangeAdmin.password),
    ).toBe(false);
  });

  it('keeps password-reset routes disabled and persists safe audit records', async () => {
    const sessionsBefore = await prisma.passwordResetToken.count();
    const jobsBefore = await prisma.emailJob.count({
      where: { jobType: 'PASSWORD_RESET' },
    });
    const agent = request.agent(app!.getHttpServer());
    const csrfToken = await issueCsrf(agent);
    const forgot = await track(
      agent
        .post('/api/v1/auth/forgot-password')
        .set('Origin', FRONTEND_ORIGIN)
        .set('X-CSRF-Token', csrfToken)
        .send({ email: bootstrapAdmin.email }),
    );
    expect(forgot.status).toBe(503);
    expect(forgot.body.error.code).toBe('PASSWORD_RESET_UNAVAILABLE');
    expect(forgot.headers['cache-control']).toBe('no-store');
    const reset = await track(
      agent
        .post('/api/v1/auth/reset-password')
        .set('Origin', FRONTEND_ORIGIN)
        .set('X-CSRF-Token', csrfToken)
        .send({
          token: randomBytes(32).toString('base64url'),
          newPassword: newPassword(),
        }),
    );
    expect(reset.status).toBe(503);
    expect(reset.body.error.code).toBe('PASSWORD_RESET_UNAVAILABLE');
    expect(await prisma.passwordResetToken.count()).toBe(sessionsBefore);
    expect(
      await prisma.emailJob.count({ where: { jobType: 'PASSWORD_RESET' } }),
    ).toBe(jobsBefore);

    const logs = await prisma.activityLog.findMany({
      where: { requestId: { in: [...requestIds] } },
      select: { action: true, adminId: true, metadata: true, requestId: true },
    });
    const actions = logs.map(({ action }) => action);
    expect(actions).toEqual(
      expect.arrayContaining([
        'ADMIN_LOGIN_SUCCEEDED',
        'ADMIN_LOGIN_FAILED',
        'ADMIN_PROFILE_UPDATED',
        'ADMIN_PASSWORD_CHANGED',
        'ADMIN_LOGOUT',
        'PASSWORD_RESET_UNAVAILABLE_REQUEST',
      ]),
    );
    const serialized = JSON.stringify(logs);
    const secrets = [
      bootstrapAdmin.password,
      regularAdmin.password,
      inactiveAdmin.password,
      outdatedHashAdmin.password,
      passwordRaceAdmin.password,
      staleLoginRaceAdmin.password,
      concurrentChangeAdmin.password,
      ...rawSessionTokens,
    ];
    expect(secrets.some((secret) => serialized.includes(secret))).toBe(false);
    expect(serialized.includes(bootstrapAdmin.passwordHash)).toBe(false);
  });
});

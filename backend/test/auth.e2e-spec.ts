import * as argon2 from 'argon2';
import cookieParser from 'cookie-parser';
import { Test } from '@nestjs/testing';
import { ValidationPipe } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';

import { AppModule } from '../src/app.module';
import { requestIdMiddleware } from '../src/common/middleware/request-id.middleware';
import { ARGON2ID_OPTIONS } from '../src/modules/auth/services/password.service';
import { PrismaService } from '../src/prisma/prisma.service';

const TEST_EMAIL = 'auth-fixture@example.test';
const TEST_PASSWORD = 'test-only long passphrase 123!';

describe('Authentication HTTP flows (e2e with isolated Prisma mocks)', () => {
  let app: INestApplication;
  let agent: ReturnType<typeof request.agent>;
  let csrfToken: string;
  let admin: {
    id: string;
    fullName: string;
    email: string;
    passwordHash: string;
    isActive: boolean;
    roleId: string;
  };
  const sessions = new Map<
    string,
    {
      id: string;
      adminId: string;
      tokenHash: string;
      createdAt: Date;
      expiresAt: Date;
      lastSeenAt: Date;
      revokedAt: Date | null;
    }
  >();
  const auditEvents: Array<Record<string, unknown>> = [];

  const adminModel = {
    findUnique: jest.fn(async ({ where }: { where: Record<string, string> }) => {
        if (where.email) {
          return where.email === admin.email
            ? {
                id: admin.id,
                passwordHash: admin.passwordHash,
                isActive: admin.isActive,
              }
            : null;
        }

        if (where.id === admin.id) {
          return {
            id: admin.id,
            fullName: admin.fullName,
            email: admin.email,
            isActive: admin.isActive,
            role: {
              name: 'SUPER_ADMIN',
              rolePermissions: [
                { permission: { code: 'services.read' } },
                { permission: { code: 'blogs.read' } },
              ],
            },
          };
        }

        return null;
    }),
    updateMany: jest.fn(
      async ({
        where,
        data,
      }: {
        where: { id: string; email?: string; isActive?: boolean; passwordHash?: string };
        data: { lastLoginAt?: Date; passwordHash?: string };
      }) => {
        if (
          where.id !== admin.id ||
          (where.email !== undefined && where.email !== admin.email) ||
          (where.isActive && !admin.isActive) ||
          (where.passwordHash && where.passwordHash !== admin.passwordHash)
        ) {
          return { count: 0 };
        }
        if (data.passwordHash) {
          admin.passwordHash = data.passwordHash;
        }
        return { count: 1 };
      },
    ),
  };
  const sessionModel = {
    create: jest.fn(
      async ({
        data,
      }: {
        data: {
          adminId: string;
          tokenHash: string;
          expiresAt: Date;
          lastSeenAt: Date;
        };
      }) => {
        const id = `session-${sessions.size + 1}`;
        sessions.set(data.tokenHash, {
          id,
          ...data,
          createdAt: new Date(),
          revokedAt: null,
        });
        return { id };
      },
    ),
    findUnique: jest.fn(
      async ({ where }: { where: { tokenHash: string } }) =>
        sessions.get(where.tokenHash) ?? null,
    ),
    updateMany: jest.fn(
      async ({
        where,
        data,
      }: {
        where: { id?: string; adminId?: string; revokedAt?: null };
        data: { revokedAt?: Date; lastSeenAt?: Date };
      }) => {
        const matchingSessions = [...sessions.values()].filter(
          (item) =>
            (!where.id || item.id === where.id) &&
            (!where.adminId || item.adminId === where.adminId) &&
            (!where.revokedAt || item.revokedAt === null),
        );
        for (const session of matchingSessions) {
          if (data.revokedAt) {
            session.revokedAt = data.revokedAt;
          }
          if (data.lastSeenAt) {
            session.lastSeenAt = data.lastSeenAt;
          }
        }
        return { count: matchingSessions.length };
      },
    ),
  };
  const activityLogModel = {
    create: jest.fn(async ({ data }: { data: Record<string, unknown> }) => {
      auditEvents.push(data);
      return data;
    }),
  };
  const transactionClient = {
    admin: adminModel,
    session: sessionModel,
    activityLog: activityLogModel,
    passwordResetToken: {
      updateMany: jest.fn(async () => ({ count: 0 })),
    },
    emailJob: {
      updateMany: jest.fn(async () => ({ count: 0 })),
    },
  };
  const prismaMock = {
    $connect: jest.fn(),
    $disconnect: jest.fn(),
    $transaction: jest.fn(
      (callback: (transaction: typeof transactionClient) => Promise<unknown>) =>
        callback(transactionClient),
    ),
    ...transactionClient,
  };

  beforeAll(async () => {
    admin = {
      id: '00000000-0000-4000-8000-000000000001',
      fullName: 'Isolated Test Administrator',
      email: TEST_EMAIL,
      passwordHash: await argon2.hash(TEST_PASSWORD, ARGON2ID_OPTIONS),
      isActive: true,
      roleId: '00000000-0000-4000-8000-000000000002',
    };

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(prismaMock)
      .compile();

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
    agent = request.agent(app.getHttpServer());
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    const response = await agent.get('/api/v1/auth/csrf-token').expect(200);
    expect(response.headers['cache-control']).toBe('no-store');
    csrfToken = response.body.data.token as string;
  });

  it('requires authentication and completes login, profile, and logout securely', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/auth/profile')
      .expect(401);

    const login = await agent
      .post('/api/v1/auth/login')
      .set('Origin', 'http://localhost:3000')
      .set('X-CSRF-Token', csrfToken)
      .send({ email: ` ${TEST_EMAIL.toUpperCase()} `, password: TEST_PASSWORD })
      .expect(200);

    expect(login.body.data).toEqual({
      id: admin.id,
      fullName: admin.fullName,
      email: TEST_EMAIL,
      role: 'SUPER_ADMIN',
      permissions: ['services.read', 'blogs.read'],
    });
    expect(JSON.stringify(login.body)).not.toContain('passwordHash');
    expect(JSON.stringify(login.body)).not.toContain('token');
    expect(login.headers['set-cookie']).toBeDefined();
    expect(String(login.headers['set-cookie'])).toContain('HttpOnly');
    expect(String(login.headers['set-cookie'])).toContain('SameSite=Lax');
    expect(login.headers['cache-control']).toBe('no-store');
    expect(JSON.stringify(auditEvents)).not.toContain(TEST_EMAIL);
    expect(JSON.stringify(auditEvents)).not.toContain(TEST_PASSWORD);

    const profile = await agent.get('/api/v1/auth/profile').expect(200);
    expect(profile.body.data.email).toBe(TEST_EMAIL);
    expect(profile.headers['cache-control']).toBe('no-store');

    const authenticatedCsrf = await agent
      .get('/api/v1/auth/csrf-token')
      .expect(200);
    const logout = await agent
      .post('/api/v1/auth/logout')
      .set('Origin', 'http://localhost:3000')
      .set('X-CSRF-Token', authenticatedCsrf.body.data.token as string)
      .expect(204);

    expect(logout.headers['set-cookie']).toBeDefined();
    expect(String(logout.headers['set-cookie'])).toMatch(
      /prasa_admin_session=;/,
    );
    await agent.get('/api/v1/auth/profile').expect(401);
    expect(auditEvents.map((event) => event.action)).toEqual(
      expect.arrayContaining(['ADMIN_LOGIN_SUCCEEDED', 'ADMIN_LOGOUT']),
    );
  });

  it('returns the same invalid-credentials response for unknown and incorrect accounts', async () => {
    const incorrectPassword = await agent
      .post('/api/v1/auth/login')
      .set('Origin', 'http://localhost:3000')
      .set('X-CSRF-Token', csrfToken)
      .send({ email: TEST_EMAIL, password: 'incorrect password' })
      .expect(401);
    const unknownAccount = await agent
      .post('/api/v1/auth/login')
      .set('Origin', 'http://localhost:3000')
      .set('X-CSRF-Token', csrfToken)
      .send({
        email: 'unknown-fixture@example.test',
        password: 'incorrect password',
      })
      .expect(401);

    expect(incorrectPassword.body.error).toEqual(
      unknownAccount.body.error,
    );
    expect(incorrectPassword.body.error.code).toBe('INVALID_CREDENTIALS');
    expect(auditEvents).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ action: 'ADMIN_LOGIN_FAILED' }),
      ]),
    );
  });

  it('rejects login CSRF from an untrusted or absent Origin', async () => {
    await agent
      .post('/api/v1/auth/login')
      .set('Origin', 'https://attacker.example.test')
      .set('X-CSRF-Token', csrfToken)
      .send({ email: TEST_EMAIL, password: TEST_PASSWORD })
      .expect(403);
  });

  it('restricts profile fields and revokes sessions after password change', async () => {
    await agent
      .post('/api/v1/auth/login')
      .set('Origin', 'http://localhost:3000')
      .set('X-CSRF-Token', csrfToken)
      .send({ email: TEST_EMAIL, password: TEST_PASSWORD })
      .expect(200);

    const authenticatedCsrf = await agent
      .get('/api/v1/auth/csrf-token')
      .expect(200);
    await agent
      .patch('/api/v1/auth/profile')
      .set('Origin', 'http://localhost:3000')
      .set('X-CSRF-Token', authenticatedCsrf.body.data.token as string)
      .send({ email: 'changed@example.test' })
      .expect(400);

    const changed = await agent
      .post('/api/v1/auth/change-password')
      .set('Origin', 'http://localhost:3000')
      .set('X-CSRF-Token', authenticatedCsrf.body.data.token as string)
      .send({
        currentPassword: TEST_PASSWORD,
        newPassword: 'new test-only secure passphrase 456!',
      })
      .expect(204);

    expect(changed.headers['set-cookie']).toBeDefined();
    expect([...sessions.values()].every((session) => session.revokedAt)).toBe(
      true,
    );
    await agent.get('/api/v1/auth/profile').expect(401);
    expect(auditEvents.map((event) => event.action)).toContain(
      'ADMIN_PASSWORD_CHANGED',
    );
  });

  it('keeps password-reset routes unavailable without secure delivery', async () => {
    const response = await agent
      .post('/api/v1/auth/forgot-password')
      .set('Origin', 'http://localhost:3000')
      .set('X-CSRF-Token', csrfToken)
      .send({ email: TEST_EMAIL })
      .expect(503);

    expect(response.body.error.code).toBe('PASSWORD_RESET_UNAVAILABLE');
    expect(JSON.stringify(response.body)).not.toContain(TEST_EMAIL);
    expect(JSON.stringify(response.body)).not.toContain('token');
  });
});

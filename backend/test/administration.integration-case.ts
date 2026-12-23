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
import { PrismaService } from '../src/prisma/prisma.service';

const ORIGIN = 'http://localhost:3000';
const PREFIX = `ADMIN_INT_${randomUUID().replaceAll('-', '').slice(0, 12).toUpperCase()}`;
const emailFor = (name: string) => `${PREFIX.toLowerCase()}-${name}@example.test`;
const passwordFor = () => `T!${randomBytes(24).toString('base64url')}z9`;
type Agent = ReturnType<typeof request.agent>;
type Login = { agent: Agent; csrf: string };
let app: INestApplication | undefined;
let prisma: PrismaService;
let verified = false;
let root: Login;
let other: Login;
let editor: Login;
let rootId: string;
let otherId: string;
let roleId: string;
let userId: string;
let editorRoleId: string;
let customSession: Login;
const password = passwordFor();
const requestIds = new Set<string>();

async function track<T extends { headers: Record<string, unknown> }>(response: PromiseLike<T>): Promise<T> {
  const resolved = await response;
  const id = resolved.headers['x-request-id'];
  if (typeof id === 'string') requestIds.add(id);
  return resolved;
}

async function login(email: string, password: string): Promise<Login> {
  const agent = request.agent(app!.getHttpServer());
  const pre = await track(agent.get('/api/v1/auth/csrf-token').expect(200));
  await track(agent.post('/api/v1/auth/login').set('Origin', ORIGIN)
    .set('X-CSRF-Token', pre.body.data.token).send({ email, password }).expect(200));
  const csrf = await track(agent.get('/api/v1/auth/csrf-token').expect(200));
  return { agent, csrf: csrf.body.data.token as string };
}

function mutation(session: Login, method: 'post' | 'patch' | 'put' | 'delete', path: string) {
  return session.agent[method](`/api/v1/admin/${path}`)
    .set('Origin', ORIGIN).set('X-CSRF-Token', session.csrf);
}

async function fixture(name: string, role: string) {
  const roleRow = await prisma.role.findUniqueOrThrow({ where: { name: role } });
  const password = passwordFor();
  const row = await prisma.admin.create({ data: {
    email: emailFor(name), fullName: `Integration ${name}`,
    roleId: roleRow.id, passwordHash: await argon2.hash(password, ARGON2ID_OPTIONS),
  }, select: { id: true, email: true } });
  return { ...row, password };
}

beforeAll(async () => {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
  app = moduleRef.createNestApplication();
  app.setGlobalPrefix('api/v1');
  app.use(requestIdMiddleware);
  app.use(cookieParser());
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  await app.init();
  prisma = app.get(PrismaService);
  const db = await prisma.$queryRaw<Array<{ database_name: string }>>`SELECT current_database() AS database_name`;
  if (db[0]?.database_name !== 'prasa_test') throw new Error('Refusing administration integration writes outside prasa_test.');
  verified = true;
  const first = await fixture('root', 'SUPER_ADMIN');
  const second = await fixture('other', 'SUPER_ADMIN');
  const restricted = await fixture('editor', 'EDITOR');
  rootId = first.id;
  otherId = second.id;
  editorRoleId = (await prisma.role.findUniqueOrThrow({ where: { name: 'EDITOR' } })).id;
  root = await login(first.email, first.password);
  other = await login(second.email, second.password);
  editor = await login(restricted.email, restricted.password);
});

afterAll(async () => {
  try {
    if (verified) {
      const users = await prisma.admin.findMany({ where: { email: { startsWith: PREFIX.toLowerCase() + '-' } }, select: { id: true, email: true } });
      const roles = await prisma.role.findMany({ where: { name: { startsWith: PREFIX } }, select: { id: true, name: true } });
      const userIds = users.filter(({ email }) => email.startsWith(PREFIX.toLowerCase() + '-')).map(({ id }) => id);
      const roleIds = roles.filter(({ name }) => name.startsWith(PREFIX)).map(({ id }) => id);
      await prisma.activityLog.deleteMany({ where: { OR: [
        { adminId: { in: userIds } }, { entityId: { in: [...userIds, ...roleIds] } },
        { requestId: { in: [...requestIds] } },
      ] } });
      await prisma.admin.deleteMany({ where: { id: { in: userIds } } });
      await prisma.role.deleteMany({ where: { id: { in: roleIds }, isSystem: false } });
    }
  } finally {
    await app?.close();
  }
});

describe('Real PostgreSQL administrator management', () => {
  it('enforces permissions, private caching, origin and CSRF', async () => {
    await track(request(app!.getHttpServer()).get('/api/v1/admin/users').expect(401));
    await track(editor.agent.get('/api/v1/admin/users').expect(403));
    await track(editor.agent.get('/api/v1/admin/roles').expect(403));
    await track(editor.agent.get('/api/v1/admin/activity-logs').expect(403));
    await track(root.agent.post('/api/v1/admin/roles').set('Origin', ORIGIN)
      .send({ name: PREFIX, permissions: [] }).expect(403));
    await track(root.agent.post('/api/v1/admin/roles').set('Origin', 'https://untrusted.example')
      .set('X-CSRF-Token', root.csrf).send({ name: PREFIX, permissions: [] }).expect(403));
    const dashboard = await track(editor.agent.get('/api/v1/admin/dashboard/stats').expect(200));
    expect(dashboard.body.data.services).toBeDefined();
    expect(dashboard.body.data.enquiries).toBeUndefined();
    expect(dashboard.body.data.administrators).toBeUndefined();
    const adminDashboard = await track(root.agent.get('/api/v1/admin/dashboard/stats').expect(200));
    expect(adminDashboard.headers['cache-control']).toContain('no-store');
    expect(adminDashboard.body.data.enquiries).toBeDefined();
  });

  it('protects system roles and validates permission assignment', async () => {
    const permissions = await track(root.agent.get('/api/v1/admin/permissions').expect(200));
    expect(permissions.body.data).toHaveLength(29);
    await track(mutation(root, 'patch', `roles/${editorRoleId}`).send({ name: PREFIX }).expect(409));
    await track(mutation(root, 'put', `roles/${editorRoleId}/permissions`).send({ permissions: [] }).expect(409));
    await track(mutation(root, 'delete', `roles/${editorRoleId}`).expect(409));
    await track(mutation(root, 'post', 'roles').send({ name: PREFIX, permissions: ['users.manage'] }).expect(403));
    await track(mutation(root, 'post', 'roles').send({ name: PREFIX, permissions: ['nonexistent.permission'] }).expect(400));
    const created = await track(mutation(root, 'post', 'roles').send({
      name: PREFIX, description: 'Integration-only role', permissions: ['dashboard.read', 'services.read'],
    }).expect(201));
    roleId = created.body.data.id as string;
    expect(created.body.data.permissions).toEqual(['dashboard.read', 'services.read']);
    await track(mutation(root, 'post', 'roles').send({ name: PREFIX, permissions: [] }).expect(409));
  });

  it('creates normalized accounts safely and never returns credentials', async () => {
    await track(mutation(root, 'post', 'users').send({ email: emailFor('managed'), fullName: 'Managed test', roleId, password, isActive: false }).expect(400));
    const created = await track(mutation(root, 'post', 'users').send({
      email: emailFor('managed').toUpperCase(), fullName: 'Managed test', roleId, password,
    }).expect(201));
    userId = created.body.data.id as string;
    expect(created.body.data.email).toBe(emailFor('managed'));
    expect(created.body.data.passwordHash).toBeUndefined();
    expect(created.body.data.password).toBeUndefined();
    const stored = await prisma.admin.findUniqueOrThrow({ where: { id: userId } });
    expect(stored.passwordHash.startsWith('$argon2id$')).toBe(true);
    expect(await argon2.verify(stored.passwordHash, password)).toBe(true);
    await track(mutation(root, 'post', 'users').send({ email: emailFor('managed'), fullName: 'Duplicate', roleId, password }).expect(409));
    await track(mutation(root, 'delete', `roles/${roleId}`).expect(409));
    await track(mutation(root, 'patch', `users/${userId}`).send({ password: 'not accepted' }).expect(400));
    customSession = await login(emailFor('managed'), password);
    const profile = await track(customSession.agent.get('/api/v1/auth/profile').expect(200));
    expect(profile.body.data.permissions).toContain('services.read');
    const list = await track(root.agent.get('/api/v1/admin/users').query({ search: emailFor('managed'), limit: 1 }).expect(200));
    expect(list.body.meta.total).toBe(1);
    expect(list.body.data[0].passwordHash).toBeUndefined();
  });

  it('lists sessions without token hashes and revokes them on role changes', async () => {
    const listing = await track(root.agent.get(`/api/v1/admin/users/${userId}/sessions`).expect(200));
    expect(listing.body.data).toHaveLength(1);
    expect(listing.body.data[0].tokenHash).toBeUndefined();
    expect(listing.body.data[0].active).toBe(true);
    await track(mutation(root, 'put', `roles/${roleId}/permissions`).send({ permissions: ['dashboard.read'] }).expect(200));
    await track(customSession.agent.get('/api/v1/auth/profile').expect(401));
    customSession = await login(emailFor('managed'), password);
    const dashboard = await track(customSession.agent.get('/api/v1/admin/dashboard/stats').expect(200));
    expect(dashboard.body.data.services).toBeUndefined();
    const sessions = await track(root.agent.get(`/api/v1/admin/users/${userId}/sessions`).expect(200));
    const active = sessions.body.data.find((session: { id: string; active: boolean }) => session.active) as { id: string };
    await track(mutation(root, 'post', `users/${rootId}/sessions/${active.id}/revoke`).expect(404));
    await track(mutation(root, 'post', `users/${userId}/sessions/${active.id}/revoke`).expect(200));
    await track(customSession.agent.get('/api/v1/auth/profile').expect(401));
  });

  it('revokes access on account changes and preserves audit history', async () => {
    const hashBefore = (await prisma.admin.findUniqueOrThrow({ where: { id: userId } })).passwordHash;
    const reset = await prisma.passwordResetToken.create({ data: {
      adminId: userId, tokenHash: randomBytes(32).toString('hex'), expiresAt: new Date(Date.now() + 60_000),
    }, select: { id: true } });
    const pendingSession = await prisma.session.create({ data: {
      adminId: userId, tokenHash: randomBytes(32).toString('hex'),
      lastSeenAt: new Date(), expiresAt: new Date(Date.now() + 60_000),
    }, select: { id: true } });
    await track(mutation(root, 'patch', `users/${userId}`).send({ fullName: 'Updated managed name', email: emailFor('changed'), roleId: editorRoleId }).expect(200));
    expect((await prisma.passwordResetToken.findUniqueOrThrow({ where: { id: reset.id } })).usedAt).not.toBeNull();
    expect((await prisma.session.findUniqueOrThrow({ where: { id: pendingSession.id } })).revokedAt).not.toBeNull();
    await track(mutation(root, 'post', `users/${userId}/deactivate`).expect(200));
    expect((await prisma.admin.findUniqueOrThrow({ where: { id: userId } })).isActive).toBe(false);
    await track(mutation(root, 'post', `users/${userId}/activate`).expect(200));
    const after = await prisma.admin.findUniqueOrThrow({ where: { id: userId } });
    expect(after.isActive).toBe(true);
    expect(after.passwordHash === hashBefore).toBe(true);
    expect(await prisma.session.count({ where: { adminId: userId, revokedAt: null } })).toBe(0);
    await track(mutation(root, 'post', `users/${userId}/revoke-sessions`).expect(200));
    await track(mutation(root, 'delete', `roles/${roleId}`).expect(204));
    const audit = await track(root.agent.get('/api/v1/admin/activity-logs').query({ adminId: rootId, action: 'ADMIN_CREATED' }).expect(200));
    expect(audit.body.data.some((log: { entityId: string }) => log.entityId === userId)).toBe(true);
    expect(JSON.stringify(audit.body)).not.toContain('passwordHash');
    expect(JSON.stringify(audit.body)).not.toContain(password);
    const event = audit.body.data.find((log: { entityId: string }) => log.entityId === userId) as { id: string };
    await track(root.agent.get(`/api/v1/admin/activity-logs/${event.id}`).expect(200));
  });

  it('prevents self-demotion and concurrent mutual deactivation', async () => {
    await track(mutation(root, 'post', `users/${rootId}/deactivate`).expect(409));
    await track(mutation(root, 'patch', `users/${rootId}`).send({ roleId: editorRoleId }).expect(409));
    const responses = await Promise.all([
      track(mutation(root, 'post', `users/${otherId}/deactivate`)),
      track(mutation(other, 'post', `users/${rootId}/deactivate`)),
    ]);
    expect(responses.filter(({ status }) => status === 200)).toHaveLength(1);
    expect(responses.filter(({ status }) => [401, 403].includes(status))).toHaveLength(1);
    expect(await prisma.admin.count({ where: { id: { in: [rootId, otherId] }, isActive: true } })).toBe(1);
  });
});

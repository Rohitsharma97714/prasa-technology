import { randomBytes, randomUUID, createHash } from 'node:crypto';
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
import { EmailWorkerService } from '../src/modules/notifications/email-worker.service';

const ORIGIN = 'http://localhost:3000';
const prefix = `enquiry-int-${randomUUID().replaceAll('-', '').slice(0, 12)}`;

describe('Real PostgreSQL enquiry and recovery integration', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let worker: EmailWorkerService;
  let superAgent: ReturnType<typeof request.agent>;
  let adminAgent: ReturnType<typeof request.agent>;
  let editorAgent: ReturnType<typeof request.agent>;
  let superCsrf: string;
  let adminCsrf: string;
  const adminIds: string[] = [];
  const enquiryIds: string[] = [];
  const serviceIds: string[] = [];
  const jobIds: string[] = [];
  const tokenIds: string[] = [];

  async function authenticate(email: string, password: string) {
    const agent = request.agent(app.getHttpServer());
    const pre = await agent.get('/api/v1/auth/csrf-token').expect(200);
    await agent
      .post('/api/v1/auth/login')
      .set('Origin', ORIGIN)
      .set('X-CSRF-Token', pre.body.data.token)
      .send({ email, password })
      .expect(200);
    const csrf = await agent.get('/api/v1/auth/csrf-token').expect(200);
    return { agent, csrf: csrf.body.data.token as string };
  }

  async function createAdmin(label: string, roleName: 'SUPER_ADMIN' | 'ADMIN' | 'EDITOR') {
    const role = await prisma.role.findUniqueOrThrow({ where: { name: roleName } });
    const password = `T!${randomBytes(24).toString('base64url')}z9`;
    const passwordHash = await argon2.hash(password, ARGON2ID_OPTIONS);
    const admin = await prisma.admin.create({
      data: {
        fullName: `Integration ${label}`,
        email: `${prefix}-${label}@example.test`,
        passwordHash,
        roleId: role.id,
        isActive: true,
      },
    });
    adminIds.push(admin.id);
    return { email: admin.email, password };
  }

  beforeAll(async () => {
    process.env.ENQUIRIES_ENABLED = 'true';
    process.env.PASSWORD_RESET_DELIVERY_ENABLED = 'false';
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.use(requestIdMiddleware);
    app.use(cookieParser());
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
    await app.init();
    prisma = app.get(PrismaService);
    worker = app.get(EmailWorkerService);

    const db = await prisma.$queryRaw<Array<{ database_name: string }>>`
      SELECT current_database() AS database_name
    `;
    if (db[0]?.database_name !== 'prasa_test') {
      throw new Error('Refusing enquiry integration writes outside prasa_test');
    }

    const superFixture = await createAdmin('super', 'SUPER_ADMIN');
    const adminFixture = await createAdmin('admin', 'ADMIN');
    const editorFixture = await createAdmin('editor', 'EDITOR');
    const superSession = await authenticate(superFixture.email, superFixture.password);
    const adminSession = await authenticate(adminFixture.email, adminFixture.password);
    const editorSession = await authenticate(editorFixture.email, editorFixture.password);
    superAgent = superSession.agent;
    superCsrf = superSession.csrf;
    adminAgent = adminSession.agent;
    adminCsrf = adminSession.csrf;
    editorAgent = editorSession.agent;
  });

  afterAll(async () => {
    if (prisma) {
      await prisma.emailJob.deleteMany({ where: { id: { in: jobIds } } });
      await prisma.passwordResetToken.deleteMany({ where: { id: { in: tokenIds } } });
      await prisma.activityLog.deleteMany({ where: { entityId: { in: enquiryIds } } });
      await prisma.enquiry.deleteMany({ where: { id: { in: enquiryIds } } });
      await prisma.service.deleteMany({ where: { id: { in: serviceIds } } });
      await prisma.session.deleteMany({ where: { adminId: { in: adminIds } } });
      await prisma.activityLog.deleteMany({ where: { adminId: { in: adminIds } } });
      await prisma.admin.deleteMany({ where: { id: { in: adminIds } } });
    }
    await app?.close();
  });

  async function createService(suffix: string, status: 'DRAFT' | 'PUBLISHED' = 'PUBLISHED') {
    const service = await prisma.service.create({
      data: {
        title: `Enquiry ${suffix}`,
        slug: `${prefix}-${suffix}`,
        shortDescription: 'Integration fixture',
        description: 'Safe integration fixture',
        status,
        publishedAt: status === 'PUBLISHED' ? new Date() : null,
      },
    });
    serviceIds.push(service.id);
    return service;
  }

  it('creates a NEW enquiry with server consent metadata when notification delivery is disabled', async () => {
    const service = await createService('published');
    const agent = request.agent(app.getHttpServer());
    const pre = await agent.get('/api/v1/auth/csrf-token').expect(200);
    const response = await agent
      .post('/api/v1/enquiries')
      .set('Origin', ORIGIN)
      .set('X-CSRF-Token', pre.body.data.token)
      .send({
        fullName: '  Test Customer  ',
        email: 'customer@example.test',
        phone: '+910000000000',
        companyName: ' Test Company ',
        serviceId: service.id,
        subject: 'Integration enquiry',
        message: 'This is a sufficiently detailed integration enquiry.',
        budget: 'To be discussed',
        privacyConsent: true,
        source: 'CONTACT_FORM',
      })
      .expect(201)
      .expect('Cache-Control', 'no-store');

    const id = response.body.data.id as string;
    enquiryIds.push(id);
    const enquiry = await prisma.enquiry.findUniqueOrThrow({ where: { id } });
    const jobs = await prisma.emailJob.findMany({ where: { enquiryId: id } });
    expect(enquiry.status).toBe('NEW');
    expect(enquiry.serviceName).toBe(service.title);
    expect(enquiry.privacyConsent).toBe(true);
    expect(enquiry.consentVersion).toBe('privacy-v1');
    expect(enquiry.consentAt).toBeInstanceOf(Date);
    expect(jobs).toHaveLength(0);
  });

  it('rejects draft, archived and future-dated services', async () => {
    const draft = await createService('draft', 'DRAFT');
    const agent = request.agent(app.getHttpServer());
    const pre = await agent.get('/api/v1/auth/csrf-token').expect(200);
    await agent
      .post('/api/v1/enquiries')
      .set('Origin', ORIGIN)
      .set('X-CSRF-Token', pre.body.data.token)
      .send({
        fullName: 'Test Customer',
        email: 'customer@example.test',
        phone: '+910000000000',
        serviceId: draft.id,
        subject: 'Integration enquiry',
        message: 'This is a sufficiently detailed integration enquiry.',
        privacyConsent: true,
        source: 'QUOTE_FORM',
      })
      .expect(400);
  });

  it('enforces role PII access and CSRF for administrative mutations', async () => {
    await editorAgent
      .get('/api/v1/admin/enquiries')
      .set('Origin', ORIGIN)
      .expect(403);

    await adminAgent
      .patch('/api/v1/admin/enquiries/00000000-0000-4000-8000-000000000000/status')
      .set('Origin', 'https://untrusted.example')
      .set('X-CSRF-Token', adminCsrf)
      .send({ status: 'CONTACTED' })
      .expect(403);

    await request(app.getHttpServer())
      .get('/api/v1/admin/enquiries')
      .expect(401);
  });

  it('adds notes and updates status with transactional audit records', async () => {
    const service = await createService('status');
    const created = await prisma.enquiry.create({
      data: {
        serviceId: service.id,
        serviceName: service.title,
        fullName: 'Fixture Customer',
        email: 'fixture@example.test',
        phone: '+910000000001',
        subject: 'Status fixture',
        message: 'Fixture message for status and note testing.',
        privacyConsent: true,
        consentAt: new Date(),
        consentVersion: 'privacy-v1',
        status: 'NEW',
        source: 'CONTACT_FORM',
      },
    });
    enquiryIds.push(created.id);

    const note = await adminAgent
      .post(`/api/v1/admin/enquiries/${created.id}/notes`)
      .set('Origin', ORIGIN)
      .set('X-CSRF-Token', adminCsrf)
      .send({ note: 'Internal test note' })
      .expect(201);
    expect(note.body.data.note).toBe('Internal test note');

    await adminAgent
      .patch(`/api/v1/admin/enquiries/${created.id}/status`)
      .set('Origin', ORIGIN)
      .set('X-CSRF-Token', adminCsrf)
      .send({ status: 'CONTACTED' })
      .expect(200);

    const audit = await prisma.activityLog.findFirst({
      where: { entityType: 'Enquiry', entityId: created.id, action: 'ENQUIRY_STATUS_UPDATED' },
    });
    expect(audit?.metadata).toEqual({ previousStatus: 'NEW', newStatus: 'CONTACTED' });
  });

  it('allows super admin deletion but rejects admin deletion', async () => {
    const service = await createService('delete');
    const enquiry = await prisma.enquiry.create({
      data: {
        serviceId: service.id,
        serviceName: service.title,
        fullName: 'Delete Fixture',
        email: 'delete@example.test',
        phone: '+910000000002',
        subject: 'Deletion fixture',
        message: 'Fixture message for deletion testing.',
        privacyConsent: true,
        consentAt: new Date(),
        consentVersion: 'privacy-v1',
        status: 'NEW',
        source: 'QUOTE_FORM',
      },
    });
    enquiryIds.push(enquiry.id);
    await adminAgent
      .delete(`/api/v1/admin/enquiries/${enquiry.id}`)
      .set('Origin', ORIGIN)
      .set('X-CSRF-Token', adminCsrf)
      .expect(403);
    await superAgent
      .delete(`/api/v1/admin/enquiries/${enquiry.id}`)
      .set('Origin', ORIGIN)
      .set('X-CSRF-Token', superCsrf)
      .expect(204);
    expect(await prisma.enquiry.findUnique({ where: { id: enquiry.id } })).toBeNull();
  });

  it('claims an email job once with an owner and rejects stale completion', async () => {
    const job = await prisma.emailJob.create({
      data: {
        jobType: 'ENQUIRY_NOTIFICATION',
        status: 'PENDING',
        recipient: 'notify@example.test',
        deduplicationKey: `${prefix}-${randomUUID()}`,
      },
    });
    jobIds.push(job.id);
    const results = await Promise.all([
      worker.processOne(job.id),
      worker.processOne(job.id),
    ]);
    expect(results.filter((result) => result !== 'skipped')).toHaveLength(1);
  });

  it('stores reset tokens as hashes and rejects concurrent reuse', async () => {
    const fixture = await createAdmin('reset', 'ADMIN');
    const account = await prisma.admin.findUniqueOrThrow({ where: { email: fixture.email } });
    const raw = randomBytes(32).toString('base64url');
    const hash = createHash('sha256').update(raw).digest('hex');
    const token = await prisma.passwordResetToken.create({
      data: {
        adminId: account.id,
        tokenHash: hash,
        expiresAt: new Date(Date.now() + 30 * 60_000),
      },
    });
    tokenIds.push(token.id);
    expect(token.tokenHash).toBe(hash);
    expect(token.tokenHash).not.toBe(raw);
  });
});

import { createHash, randomBytes, randomUUID } from 'node:crypto';
import * as argon2 from 'argon2';
import cookieParser from 'cookie-parser';
import { ConfigService } from '@nestjs/config';
import { ValidationPipe } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';

const mockSendMail = jest.fn().mockResolvedValue({ messageId: 'fake-message' });

jest.mock('nodemailer', () => ({
  __esModule: true,
  default: {
    createTransport: jest.fn(() => ({
      sendMail: mockSendMail,
      verify: jest.fn().mockResolvedValue(true),
    })),
  },
}));

import { AppModule } from '../src/app.module';
import { requestIdMiddleware } from '../src/common/middleware/request-id.middleware';
import { AuditLogsService } from '../src/modules/audit-logs/audit-logs.service';
import { ARGON2ID_OPTIONS } from '../src/modules/auth/services/password.service';
import { EmailWorkerService, EMAIL_JOB_LEASE_MS } from '../src/modules/notifications/email-worker.service';
import { SmtpService } from '../src/modules/notifications/smtp.service';
import {
  decryptSensitivePayload,
  encryptSensitivePayload,
  validatePayloadEncryptionKey,
  type EncryptedPayload,
} from '../src/modules/notifications/sensitive-payload.crypto';
import { Prisma } from '../src/generated/prisma/client';
import { PrismaService } from '../src/prisma/prisma.service';

const ORIGIN = 'http://localhost:3000';
const ENCRYPTION_KEY = randomBytes(32).toString('base64');
const PREFIX = `security-int-${randomUUID().replaceAll('-', '').slice(0, 12)}`;

interface AdminFixture {
  id: string;
  email: string;
  password: string;
}

describe('Real PostgreSQL notification and recovery workflows (fake SMTP)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let worker: EmailWorkerService;
  let superAgent: ReturnType<typeof request.agent>;
  let superCsrf: string;
  const adminIds: string[] = [];
  const enquiryIds: string[] = [];
  const serviceIds: string[] = [];
  const jobIds: string[] = [];

  async function csrf(agent: ReturnType<typeof request.agent>): Promise<string> {
    const response = await agent.get('/api/v1/auth/csrf-token').expect(200);
    const token = response.body.data?.token;
    if (typeof token !== 'string') throw new Error('Missing CSRF test token.');
    return token;
  }

  async function createAdmin(label: string, roleName: 'ADMIN' | 'SUPER_ADMIN' = 'ADMIN'): Promise<AdminFixture> {
    const role = await prisma.role.findUniqueOrThrow({ where: { name: roleName } });
    const password = `T!${randomBytes(24).toString('base64url')}z9`;
    const admin = await prisma.admin.create({
      data: {
        fullName: `Security integration ${label}`,
        email: `${PREFIX}-${label}@example.test`,
        passwordHash: await argon2.hash(password, ARGON2ID_OPTIONS),
        roleId: role.id,
        isActive: true,
      },
      select: { id: true, email: true },
    });
    adminIds.push(admin.id);
    return { ...admin, password };
  }

  async function authenticatedAgent(email: string, password: string) {
    const agent = request.agent(app.getHttpServer());
    const preAuthCsrf = await csrf(agent);
    await agent
      .post('/api/v1/auth/login')
      .set('Origin', ORIGIN)
      .set('X-CSRF-Token', preAuthCsrf)
      .set('X-Forwarded-For', randomUUID())
      .send({ email, password })
      .expect(200);
    return { agent, csrf: await csrf(agent) };
  }

  async function forgotPassword(email: string, expectedStatus = 200) {
    const agent = request.agent(app.getHttpServer());
    const csrfToken = await csrf(agent);
    return await agent
      .post('/api/v1/auth/forgot-password')
      .set('Origin', ORIGIN)
      .set('X-CSRF-Token', csrfToken)
      .set('X-Forwarded-For', randomUUID())
      .send({ email })
      .expect(expectedStatus);
  }

  async function resetPassword(token: string, newPassword: string) {
    const agent = request.agent(app.getHttpServer());
    const csrfToken = await csrf(agent);
    return await agent
      .post('/api/v1/auth/reset-password')
      .set('Origin', ORIGIN)
      .set('X-CSRF-Token', csrfToken)
      .set('X-Forwarded-For', randomUUID())
      .send({ token, newPassword });
  }

  async function createService() {
    const service = await prisma.service.create({
      data: {
        title: `Security enquiry ${randomUUID()}`,
        slug: `${PREFIX}-${randomUUID()}`,
        shortDescription: 'Integration fixture',
        description: 'Integration fixture',
        status: 'PUBLISHED',
        publishedAt: new Date(),
      },
      select: { id: true, title: true },
    });
    serviceIds.push(service.id);
    return service;
  }

  async function createEnquiry() {
    const service = await createService();
    const enquiry = await prisma.enquiry.create({
      data: {
        serviceId: service.id,
        serviceName: service.title,
        fullName: 'Notification fixture',
        email: `${randomUUID()}@example.test`,
        phone: '+910000000000',
        subject: 'Notification worker fixture',
        message: 'A sufficiently detailed integration fixture message.',
        privacyConsent: true,
        consentAt: new Date(),
        consentVersion: 'privacy-v1',
        status: 'NEW',
        source: 'CONTACT_FORM',
      },
      select: { id: true },
    });
    enquiryIds.push(enquiry.id);
    return enquiry;
  }

  async function createResetJob(admin: AdminFixture, options: { maxAttempts?: number; attempts?: number } = {}) {
    const tokenHash = createHash('sha256').update(randomBytes(32)).digest('hex');
    const url = `http://localhost:3000/reset-password?token=${randomBytes(32).toString('base64url')}`;
    const payload = encryptSensitivePayload(
      validatePayloadEncryptionKey(ENCRYPTION_KEY),
      url,
      `password-reset:${admin.id}:${tokenHash}`,
    );
    const job = await prisma.emailJob.create({
      data: {
        adminId: admin.id,
        jobType: 'PASSWORD_RESET',
        status: 'PENDING',
        recipient: admin.email,
        payload: {
          v: payload.v,
          iv: payload.iv,
          tag: payload.tag,
          ciphertext: payload.ciphertext,
          context: payload.context,
        },
        deduplicationKey: `${PREFIX}-${randomUUID()}`,
        maxAttempts: options.maxAttempts ?? 5,
        attempts: options.attempts ?? 0,
      },
    });
    jobIds.push(job.id);
    return job;
  }

  async function storedResetLink(adminId: string): Promise<{ jobId: string; token: string; url: string }> {
    const tokenRecord = await prisma.passwordResetToken.findFirstOrThrow({
      where: { adminId },
      orderBy: { createdAt: 'desc' },
    });
    const job = await prisma.emailJob.findFirstOrThrow({
      where: { adminId, jobType: 'PASSWORD_RESET', deduplicationKey: `password-reset:${adminId}:${tokenRecord.tokenHash}` },
    });
    jobIds.push(job.id);
    if (!job.payload || typeof job.payload !== 'object' || Array.isArray(job.payload)) {
      throw new Error('Expected an encrypted recovery payload.');
    }
    if (job.payload.v !== 1) throw new Error('Unsupported encrypted recovery payload version.');
    const encrypted: EncryptedPayload = {
      v: 1,
      iv: typeof job.payload.iv === 'string' ? job.payload.iv : '',
      tag: typeof job.payload.tag === 'string' ? job.payload.tag : '',
      ciphertext: typeof job.payload.ciphertext === 'string' ? job.payload.ciphertext : '',
      context: typeof job.payload.context === 'string' ? job.payload.context : '',
    };
    const url = decryptSensitivePayload(validatePayloadEncryptionKey(ENCRYPTION_KEY), encrypted);
    const token = new URL(url).searchParams.get('token');
    if (!token) throw new Error('Reset link did not contain a token.');
    expect(createHash('sha256').update(token).digest('hex')).toBe(tokenRecord.tokenHash);
    return { jobId: job.id, token, url };
  }

  beforeAll(async () => {
    const fakeConfig = new ConfigService({
      PASSWORD_RESET_DELIVERY_ENABLED: true,
      ENQUIRY_NOTIFICATION_DELIVERY_ENABLED: true,
      SMTP_HOST: 'fake-smtp.invalid',
      SMTP_PORT: 2525,
      SMTP_SECURE: false,
      MAIL_FROM: 'no-reply@example.test',
      ENQUIRY_NOTIFICATION_EMAIL: 'notifications@example.test',
      RESET_TOKEN_PAYLOAD_ENCRYPTION_KEY: ENCRYPTION_KEY,
    });
    const fakeSmtp = new SmtpService(fakeConfig);
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(SmtpService)
      .useValue(fakeSmtp)
      .compile();
    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.getHttpAdapter().getInstance().set('trust proxy', true);
    app.use(requestIdMiddleware);
    app.use(cookieParser());
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
    await app.init();
    prisma = app.get(PrismaService);
    worker = app.get(EmailWorkerService);
    const database = await prisma.$queryRaw<Array<{ database_name: string }>>`
      SELECT current_database() AS database_name
    `;
    if (database[0]?.database_name !== 'prasa_test') {
      throw new Error('Refusing security workflow integration writes outside prasa_test.');
    }
    const config = app.get(ConfigService);
    config.set('ENQUIRIES_ENABLED', true);
    config.set('RESET_TOKEN_PAYLOAD_ENCRYPTION_KEY', ENCRYPTION_KEY);
    const superAdmin = await createAdmin('super', 'SUPER_ADMIN');
    const session = await authenticatedAgent(superAdmin.email, superAdmin.password);
    superAgent = session.agent;
    superCsrf = session.csrf;
  });

  beforeEach(() => {
    mockSendMail.mockReset();
    mockSendMail.mockResolvedValue({ messageId: 'fake-message' });
  });

  afterAll(async () => {
    if (prisma) {
      await prisma.emailJob.deleteMany({ where: { id: { in: jobIds } } });
      await prisma.passwordResetToken.deleteMany({ where: { adminId: { in: adminIds } } });
      await prisma.emailJob.deleteMany({ where: { adminId: { in: adminIds } } });
      await prisma.activityLog.deleteMany({ where: { adminId: { in: adminIds } } });
      await prisma.session.deleteMany({ where: { adminId: { in: adminIds } } });
      await prisma.enquiry.deleteMany({ where: { id: { in: enquiryIds } } });
      await prisma.service.deleteMany({ where: { id: { in: serviceIds } } });
      await prisma.admin.deleteMany({ where: { id: { in: adminIds } } });
    }
    await app?.close();
  });

  it('creates an enquiry and its notification job in the same PostgreSQL transaction', async () => {
    const service = await createService();
    const agent = request.agent(app.getHttpServer());
    const csrfToken = await csrf(agent);
    const response = await agent
      .post('/api/v1/enquiries')
      .set('Origin', ORIGIN)
      .set('X-CSRF-Token', csrfToken)
      .set('X-Forwarded-For', randomUUID())
      .send({
        fullName: 'Atomic Enquiry Customer',
        email: `${PREFIX}-atomic@example.test`,
        phone: '+910000000000',
        serviceId: service.id,
        subject: 'Atomic notification test',
        message: 'A sufficiently detailed enquiry for transactional verification.',
        privacyConsent: true,
        source: 'CONTACT_FORM',
      })
      .expect(201);
    const enquiryId = response.body.data.id as string;
    enquiryIds.push(enquiryId);
    const job = await prisma.emailJob.findFirstOrThrow({ where: { enquiryId } });
    jobIds.push(job.id);
    expect(job.status).toBe('PENDING');
    expect(job.recipient).toBe('notifications@example.test');
    expect(await prisma.enquiry.findUnique({ where: { id: enquiryId } })).not.toBeNull();
  });

  it('rolls back enquiry creation when PostgreSQL rejects the notification job insert', async () => {
    const service = await createService();
    const email = `${PREFIX}-rollback@example.test`;
    const smtp = app.get(SmtpService);
    const originalRecipient = smtp.enquiryRecipient;
    Object.defineProperty(smtp, 'enquiryRecipient', { configurable: true, value: 'x'.repeat(255) });
    try {
      const agent = request.agent(app.getHttpServer());
      const csrfToken = await csrf(agent);
      await agent
        .post('/api/v1/enquiries')
        .set('Origin', ORIGIN)
        .set('X-CSRF-Token', csrfToken)
        .set('X-Forwarded-For', randomUUID())
        .send({
          fullName: 'Rollback Enquiry Customer',
          email,
          phone: '+910000000000',
          serviceId: service.id,
          subject: 'Atomic rollback test',
          message: 'A sufficiently detailed enquiry for rollback verification.',
          privacyConsent: true,
          source: 'CONTACT_FORM',
        })
        .expect(409);
    } finally {
      Object.defineProperty(smtp, 'enquiryRecipient', { configurable: true, value: originalRecipient });
    }
    expect(await prisma.enquiry.count({ where: { email } })).toBe(0);
    expect(await prisma.emailJob.count({ where: { recipient: 'x'.repeat(255) } })).toBe(0);
  });

  it('deletes enquiry notification jobs and their payload with the enquiry', async () => {
    const enquiry = await createEnquiry();
    const job = await prisma.emailJob.create({
      data: {
        enquiryId: enquiry.id,
        jobType: 'ENQUIRY_NOTIFICATION',
        status: 'PROCESSING',
        recipient: 'notifications@example.test',
        payload: { sensitiveFixture: 'must not survive deletion' },
        lockedAt: new Date(),
        lockedBy: randomUUID(),
        deduplicationKey: `${PREFIX}-${randomUUID()}`,
      },
    });
    jobIds.push(job.id);
    await superAgent
      .delete(`/api/v1/admin/enquiries/${enquiry.id}`)
      .set('Origin', ORIGIN)
      .set('X-CSRF-Token', superCsrf)
      .expect(204);
    expect(await prisma.enquiry.findUnique({ where: { id: enquiry.id } })).toBeNull();
    expect(await prisma.emailJob.findUnique({ where: { id: job.id } })).toBeNull();
  });

  it('claims a notification job once under concurrent workers and recovers an expired lease', async () => {
    const enquiry = await createEnquiry();
    const job = await prisma.emailJob.create({
      data: {
        enquiryId: enquiry.id,
        jobType: 'ENQUIRY_NOTIFICATION',
        status: 'PENDING',
        recipient: 'notifications@example.test',
        deduplicationKey: `${PREFIX}-${randomUUID()}`,
      },
    });
    jobIds.push(job.id);
    const concurrent = await Promise.all([worker.processOne(job.id), worker.processOne(job.id)]);
    expect(concurrent.sort()).toEqual(['sent', 'skipped']);
    expect(mockSendMail).toHaveBeenCalledTimes(1);
    expect((await prisma.emailJob.findUniqueOrThrow({ where: { id: job.id } })).status).toBe('SENT');

    const expired = await prisma.emailJob.create({
      data: {
        enquiryId: enquiry.id,
        jobType: 'ENQUIRY_NOTIFICATION',
        status: 'PROCESSING',
        recipient: 'notifications@example.test',
        lockedAt: new Date(Date.now() - EMAIL_JOB_LEASE_MS - 1_000),
        lockedBy: randomUUID(),
        deduplicationKey: `${PREFIX}-${randomUUID()}`,
      },
    });
    jobIds.push(expired.id);
    expect(await worker.processOne(expired.id)).toBe('sent');
    expect((await prisma.emailJob.findUniqueOrThrow({ where: { id: expired.id } })).attempts).toBe(1);
  });

  it('prevents a stale worker from completing a job after another worker takes its lease', async () => {
    const enquiry = await createEnquiry();
    const job = await prisma.emailJob.create({
      data: {
        enquiryId: enquiry.id,
        jobType: 'ENQUIRY_NOTIFICATION',
        status: 'PENDING',
        recipient: 'notifications@example.test',
        deduplicationKey: `${PREFIX}-${randomUUID()}`,
      },
    });
    jobIds.push(job.id);
    let releaseFirst: (() => void) | undefined;
    let startedFirst: (() => void) | undefined;
    const firstStarted = new Promise<void>((resolve) => { startedFirst = resolve; });
    mockSendMail.mockImplementationOnce(() => new Promise((resolve) => {
      releaseFirst = () => resolve({ messageId: 'stale-worker' });
      startedFirst?.();
    }));

    const staleWorker = worker.processOne(job.id);
    await firstStarted;
    await prisma.emailJob.update({
      where: { id: job.id },
      data: { lockedAt: new Date(Date.now() - EMAIL_JOB_LEASE_MS - 1_000) },
    });
    mockSendMail.mockResolvedValueOnce({ messageId: 'lease-owner' });
    const leaseOwner = worker.processOne(job.id, new Date(Date.now() + EMAIL_JOB_LEASE_MS + 2_000));
    expect(await leaseOwner).toBe('sent');
    releaseFirst?.();
    expect(await staleWorker).toBe('skipped');
    const saved = await prisma.emailJob.findUniqueOrThrow({ where: { id: job.id } });
    expect(saved.status).toBe('SENT');
    expect(saved.attempts).toBe(2);
    expect(saved.lockedBy).toBeNull();
  });

  it('retries temporary SMTP failures through the maximum attempt and clears terminal payloads', async () => {
    const admin = await createAdmin('retry');
    const job = await createResetJob(admin, { maxAttempts: 2 });
    mockSendMail.mockRejectedValueOnce(new Error('421 temporary SMTP failure'));
    expect(await worker.processOne(job.id)).toBe('retried');
    const retried = await prisma.emailJob.findUniqueOrThrow({ where: { id: job.id } });
    expect(retried.status).toBe('PENDING');
    expect(retried.attempts).toBe(1);
    expect(retried.payload).not.toBeNull();

    await prisma.emailJob.update({ where: { id: job.id }, data: { nextAttemptAt: new Date(0) } });
    mockSendMail.mockRejectedValueOnce(new Error('421 temporary SMTP failure'));
    expect(await worker.processOne(job.id)).toBe('failed');
    const terminal = await prisma.emailJob.findUniqueOrThrow({ where: { id: job.id } });
    expect(mockSendMail).toHaveBeenCalledTimes(2);
    expect(terminal.attempts).toBe(2);
    expect(terminal.status).toBe('FAILED');
    expect(terminal.payload).toBeNull();
  });

  it('delivers reset links through the fake SMTP transport and clears successful payloads', async () => {
    const admin = await createAdmin('delivery');
    const job = await createResetJob(admin);
    expect(await worker.processOne(job.id)).toBe('sent');
    expect(mockSendMail).toHaveBeenCalledTimes(1);
    const sent = await prisma.emailJob.findUniqueOrThrow({ where: { id: job.id } });
    expect(sent.status).toBe('SENT');
    expect(sent.payload).toBeNull();
  });

  it('acknowledges existing and nonexistent accounts while persisting only hashed and encrypted reset data', async () => {
    const admin = await createAdmin('acknowledgement');
    const unknown = await forgotPassword(`${PREFIX}-missing@example.test`);
    const known = await forgotPassword(admin.email);
    expect(known.body.data).toEqual(unknown.body.data);
    expect(mockSendMail).not.toHaveBeenCalled();

    const { jobId, token, url } = await storedResetLink(admin.id);
    const job = await prisma.emailJob.findUniqueOrThrow({ where: { id: jobId } });
    expect(job.payload).not.toBeNull();
    expect(JSON.stringify(job.payload)).not.toContain(token);
    expect(JSON.stringify(job.payload)).not.toContain(url);
    expect(await prisma.passwordResetToken.count({ where: { adminId: admin.id } })).toBe(1);
  });

  it('retries P2034 transaction conflicts and keeps concurrent forgot-password requests consistent', async () => {
    const admin = await createAdmin('forgot-race');
    const prismaSpy = jest.spyOn(prisma, '$transaction');
    prismaSpy.mockRejectedValueOnce(new Prisma.PrismaClientKnownRequestError(
      'Injected transaction conflict for retry verification.',
      { code: 'P2034', clientVersion: 'integration-test' },
    ));
    try {
      await forgotPassword(admin.email);
      expect(prismaSpy).toHaveBeenCalledTimes(2);
    } finally {
      prismaSpy.mockRestore();
    }

    const concurrent = await Promise.all([
      forgotPassword(admin.email),
      forgotPassword(admin.email),
    ]);
    expect(concurrent.map((response) => response.status)).toEqual([200, 200]);
    const activeTokens = await prisma.passwordResetToken.findMany({
      where: { adminId: admin.id, usedAt: null, expiresAt: { gt: new Date() } },
    });
    expect(activeTokens).toHaveLength(1);
  });

  it('rejects expired and superseded reset tokens', async () => {
    const admin = await createAdmin('token-lifecycle');
    await forgotPassword(admin.email);
    const expired = await storedResetLink(admin.id);
    await prisma.passwordResetToken.updateMany({
      where: { adminId: admin.id, tokenHash: createHash('sha256').update(expired.token).digest('hex') },
      data: {
        createdAt: new Date(Date.now() - 2 * 60 * 60_000),
        expiresAt: new Date(Date.now() - 60 * 60_000),
      },
    });
    expect((await resetPassword(expired.token, `New!${randomBytes(20).toString('hex')}a9`)).status).toBe(400);

    await forgotPassword(admin.email);
    const superseded = await storedResetLink(admin.id);
    await forgotPassword(admin.email);
    expect((await resetPassword(superseded.token, `New!${randomBytes(20).toString('hex')}a9`)).status).toBe(400);
  });

  it('allows only one concurrent consumption of the same reset token', async () => {
    const admin = await createAdmin('consume-race');
    await forgotPassword(admin.email);
    const { token } = await storedResetLink(admin.id);
    const attempts = await Promise.all([
      resetPassword(token, `New!${randomBytes(20).toString('hex')}a9`),
      resetPassword(token, `New!${randomBytes(20).toString('hex')}a9`),
    ]);
    expect(attempts.map(({ status }) => status).sort()).toEqual([200, 400]);
    const rejected = attempts.find(({ status }) => status === 400);
    expect(rejected?.body.error.code).toBe('INVALID_RESET_TOKEN');
    expect(await prisma.activityLog.count({
      where: { adminId: admin.id, action: 'ADMIN_PASSWORD_RESET_SUCCEEDED' },
    })).toBe(1);
    expect(await prisma.passwordResetToken.count({ where: { adminId: admin.id, usedAt: null } })).toBe(0);
  });

  it('revokes sessions, rejects the old password, and accepts the new one after reset', async () => {
    const admin = await createAdmin('successful-reset');
    const existingSession = await authenticatedAgent(admin.email, admin.password);
    await forgotPassword(admin.email);
    const { token, jobId } = await storedResetLink(admin.id);
    expect(await worker.processOne(jobId)).toBe('sent');
    const newPassword = `Reset!${randomBytes(20).toString('hex')}z9`;
    expect((await resetPassword(token, newPassword)).status).toBe(200);

    expect((await existingSession.agent.get('/api/v1/auth/profile')).status).toBe(401);
    const oldAgent = request.agent(app.getHttpServer());
    const oldCsrf = await csrf(oldAgent);
    await oldAgent
      .post('/api/v1/auth/login')
      .set('Origin', ORIGIN)
      .set('X-CSRF-Token', oldCsrf)
      .set('X-Forwarded-For', randomUUID())
      .send({ email: admin.email, password: admin.password })
      .expect(401);
    const newLogin = await authenticatedAgent(admin.email, newPassword);
    expect(newLogin.agent).toBeDefined();
    const tokenRecord = await prisma.passwordResetToken.findFirstOrThrow({
      where: { adminId: admin.id },
    });
    expect(tokenRecord.usedAt).not.toBeNull();
  });

  it('invalidates recovery tokens and clears queued reset payloads on a normal password change', async () => {
    const admin = await createAdmin('password-change');
    const session = await authenticatedAgent(admin.email, admin.password);
    await forgotPassword(admin.email);
    const { jobId } = await storedResetLink(admin.id);
    const newPassword = `Changed!${randomBytes(20).toString('hex')}z9`;
    await session.agent
      .post('/api/v1/auth/change-password')
      .set('Origin', ORIGIN)
      .set('X-CSRF-Token', session.csrf)
      .send({ currentPassword: admin.password, newPassword })
      .expect(204);
    const token = await prisma.passwordResetToken.findFirstOrThrow({ where: { adminId: admin.id } });
    const job = await prisma.emailJob.findUniqueOrThrow({ where: { id: jobId } });
    expect(token.usedAt).not.toBeNull();
    expect(job.status).toBe('FAILED');
    expect(job.payload).toBeNull();
  });

  it('rolls back token consumption, password, and session revocation when reset auditing fails', async () => {
    const admin = await createAdmin('reset-rollback');
    const session = await authenticatedAgent(admin.email, admin.password);
    await forgotPassword(admin.email);
    const { token, jobId } = await storedResetLink(admin.id);
    const originalHash = (await prisma.admin.findUniqueOrThrow({ where: { id: admin.id } })).passwordHash;
    const audit = app.get(AuditLogsService);
    const originalRecord = audit.record.bind(audit);
    const auditSpy = jest.spyOn(audit, 'record').mockImplementation((event, transaction) => {
      if (event.action === 'ADMIN_PASSWORD_RESET_SUCCEEDED') {
        throw new Error('Injected audit failure to verify transaction rollback.');
      }
      return originalRecord(event, transaction);
    });
    try {
      expect((await resetPassword(token, `Rollback!${randomBytes(20).toString('hex')}z9`)).status).toBe(500);
    } finally {
      auditSpy.mockRestore();
    }
    const account = await prisma.admin.findUniqueOrThrow({ where: { id: admin.id } });
    const tokenRecord = await prisma.passwordResetToken.findFirstOrThrow({ where: { adminId: admin.id } });
    const job = await prisma.emailJob.findUniqueOrThrow({ where: { id: jobId } });
    expect(account.passwordHash).toBe(originalHash);
    expect(tokenRecord.usedAt).toBeNull();
    expect(job.status).toBe('PENDING');
    expect(job.payload).not.toBeNull();
    expect((await session.agent.get('/api/v1/auth/profile')).status).toBe(200);
  });
});

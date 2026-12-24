import { Test } from '@nestjs/testing';
import { ValidationPipe } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import request from 'supertest';

import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';
import { requestIdMiddleware } from '../src/common/middleware/request-id.middleware';

describe('Public enquiry HTTP validation (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    process.env.ENQUIRIES_ENABLED = 'false';
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PrismaService)
      .useValue({
        $connect: jest.fn(),
        $disconnect: jest.fn(),
        activityLog: { create: jest.fn().mockResolvedValue({}) },
      })
      .compile();
    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.use(requestIdMiddleware);
    app.use(cookieParser());
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('rejects unknown properties and missing privacy consent', async () => {
    const agent = request.agent(app.getHttpServer());
    const csrf = await agent.get('/api/v1/auth/csrf-token').expect(200);
    await agent
      .post('/api/v1/enquiries')
      .set('Origin', 'http://localhost:3000')
      .set('X-CSRF-Token', csrf.body.data.token)
      .send({
        fullName: 'Test Customer',
        email: 'customer@example.test',
        phone: '+910000000000',
        serviceId: '00000000-0000-4000-8000-000000000000',
        subject: 'Test enquiry',
        message: 'This is a sufficiently long test enquiry message.',
        privacyConsent: false,
        source: 'CONTACT_FORM',
        status: 'CLOSED',
      })
      .expect(400);
  });

  it('rejects public submission while ENQUIRIES_ENABLED is false', async () => {
    const agent = request.agent(app.getHttpServer());
    const csrf = await agent.get('/api/v1/auth/csrf-token').expect(200);
    await agent
      .post('/api/v1/enquiries')
      .set('Origin', 'http://localhost:3000')
      .set('X-CSRF-Token', csrf.body.data.token)
      .send({
        fullName: 'Test Customer',
        email: 'customer@example.test',
        phone: '+910000000000',
        serviceId: '00000000-0000-4000-8000-000000000000',
        subject: 'Test enquiry',
        message: 'This is a sufficiently long test enquiry message.',
        privacyConsent: true,
        source: 'CONTACT_FORM',
      })
      .expect(503);
  });
});

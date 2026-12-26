import cookieParser from 'cookie-parser';
import { Test } from '@nestjs/testing';
import { ValidationPipe } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';

import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';
import { requestIdMiddleware } from '../src/common/middleware/request-id.middleware';

describe('Password recovery HTTP flows (mocked transport)', () => {
  let app: INestApplication;

  beforeAll(async () => {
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

  it('returns 503 for disabled forgot-password delivery', async () => {
    const agent = request.agent(app.getHttpServer());
    const csrf = await agent.get('/api/v1/auth/csrf-token').expect(200);
    await agent
      .post('/api/v1/auth/forgot-password')
      .set('Origin', 'http://localhost:3000')
      .set('X-CSRF-Token', csrf.body.data.token)
      .send({ email: 'unknown@example.test' })
      .expect(503);
  });

  it('returns 503 for disabled reset-password delivery', async () => {
    const agent = request.agent(app.getHttpServer());
    const csrf = await agent.get('/api/v1/auth/csrf-token').expect(200);
    await agent
      .post('/api/v1/auth/reset-password')
      .set('Origin', 'http://localhost:3000')
      .set('X-CSRF-Token', csrf.body.data.token)
      .send({
        token: 'a'.repeat(64),
        newPassword: 'A valid test-only password 123!',
      })
      .expect(503);
  });

  it('rejects missing CSRF and untrusted Origin', async () => {
    const agent = request.agent(app.getHttpServer());
    await agent
      .post('/api/v1/auth/forgot-password')
      .set('Origin', 'https://untrusted.example')
      .send({ email: 'unknown@example.test' })
      .expect(403);
  });
});

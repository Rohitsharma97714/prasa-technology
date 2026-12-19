import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';

import { AppModule } from '../src/app.module';
import { requestIdMiddleware } from '../src/common/middleware/request-id.middleware';
import { PrismaService } from '../src/prisma/prisma.service';

describe('Application foundation (e2e)', () => {
  let app: INestApplication;
  const prismaMock = {
    $connect: jest.fn(),
    $disconnect: jest.fn(),
    $queryRaw: jest.fn(),
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(prismaMock)
      .compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.use(requestIdMiddleware);
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    prismaMock.$queryRaw.mockClear();
    prismaMock.$queryRaw.mockResolvedValue([{ '?column?': 1 }]);
  });

  it('initializes the application and serves liveness in the API envelope', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/health/live')
      .expect(200);

    expect(response.body).toEqual({
      success: true,
      message: 'Request successful',
      data: { status: 'ok' },
    });
    expect(response.headers['x-request-id']).toBeTruthy();
    expect(prismaMock.$queryRaw).not.toHaveBeenCalled();
  });

  it('checks database connectivity for readiness', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/health/ready')
      .expect(200);

    expect(response.body.data).toEqual({ status: 'ok' });
    expect(prismaMock.$queryRaw).toHaveBeenCalledTimes(1);
  });

  it('returns a safe 503 when database readiness fails', async () => {
    prismaMock.$queryRaw.mockRejectedValueOnce(
      new Error('database connection includes private details'),
    );
    const response = await request(app.getHttpServer())
      .get('/api/v1/health/ready')
      .expect(503);

    expect(response.body.success).toBe(false);
    expect(response.body.error.code).toBe('SERVICE_UNAVAILABLE');
    expect(JSON.stringify(response.body)).not.toContain('private details');
    expect(response.body.requestId).toBe(response.headers['x-request-id']);
  });

  it('uses the standardized exception format for unknown routes', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/not-implemented')
      .expect(404);

    expect(response.body).toMatchObject({
      success: false,
      error: {
        code: 'RESOURCE_NOT_FOUND',
      },
      requestId: response.headers['x-request-id'],
    });
  });
});

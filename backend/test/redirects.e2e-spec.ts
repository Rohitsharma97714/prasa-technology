import { ApiException } from '../src/common/exceptions/api.exception';
import { createCmsE2eHarness } from './cms-e2e-support';

import request from 'supertest';

describe('SEO redirects HTTP security (e2e)', () => {
  let harness: Awaited<ReturnType<typeof createCmsE2eHarness>>;

  beforeAll(async () => {
    harness = await createCmsE2eHarness();
  });

  afterAll(async () => {
    await harness.close();
  });

  it('creates valid redirects and resolves public paths', async () => {
    const created = await request(harness.app.getHttpServer())
      .post('/api/v1/admin/redirects')
      .set('Cookie', harness.admin.cookie)
      .set('Origin', harness.origin)
      .set('X-CSRF-Token', harness.admin.csrf)
      .send({ sourcePath: '/old', destinationPath: '/new', statusCode: 302 })
      .expect(201);
    expect(created.body.data.sourcePath).toBe('/old');

    const resolved = await request(harness.app.getHttpServer())
      .get('/api/v1/redirects/resolve?path=%2Fold')
      .expect(200);
    expect(resolved.body.data.destinationPath).toBe('/new');
  });

  it('rejects invalid paths, duplicates, cycles, and reserved routes', async () => {
    harness.services.redirects.create.mockRejectedValueOnce(
      new ApiException(400, 'VALIDATION_ERROR', 'Redirect paths must be internal absolute paths'),
    );
    await request(harness.app.getHttpServer())
      .post('/api/v1/admin/redirects')
      .set('Cookie', harness.admin.cookie)
      .set('Origin', harness.origin)
      .set('X-CSRF-Token', harness.admin.csrf)
      .send({ sourcePath: 'https://evil.example/', destinationPath: '/new' })
      .expect(400);

    harness.services.redirects.create.mockRejectedValueOnce(
      new ApiException(409, 'DUPLICATE_RESOURCE', 'A redirect with this source path already exists'),
    );
    await request(harness.app.getHttpServer())
      .post('/api/v1/admin/redirects')
      .set('Cookie', harness.admin.cookie)
      .set('Origin', harness.origin)
      .set('X-CSRF-Token', harness.admin.csrf)
      .send({ sourcePath: '/old', destinationPath: '/new' })
      .expect(409);

    harness.services.redirects.create.mockRejectedValueOnce(
      new ApiException(409, 'RESOURCE_CONFLICT', 'Redirects cannot create a cycle'),
    );
    await request(harness.app.getHttpServer())
      .post('/api/v1/admin/redirects')
      .set('Cookie', harness.admin.cookie)
      .set('Origin', harness.origin)
      .set('X-CSRF-Token', harness.admin.csrf)
      .send({ sourcePath: '/a', destinationPath: '/b' })
      .expect(409);

    harness.services.redirects.create.mockRejectedValueOnce(
      new ApiException(400, 'VALIDATION_ERROR', 'Redirect paths cannot target reserved application paths'),
    );
    await request(harness.app.getHttpServer())
      .post('/api/v1/admin/redirects')
      .set('Cookie', harness.admin.cookie)
      .set('Origin', harness.origin)
      .set('X-CSRF-Token', harness.admin.csrf)
      .send({ sourcePath: '/old', destinationPath: '/api/private' })
      .expect(400);
  });

  it('rejects explicit null redirect status and activity values', async () => {
    await request(harness.app.getHttpServer())
      .patch('/api/v1/admin/redirects/00000000-0000-4000-8000-000000000001')
      .set('Cookie', harness.admin.cookie)
      .set('Origin', harness.origin)
      .set('X-CSRF-Token', harness.admin.csrf)
      .send({ statusCode: null, isActive: null })
      .expect(400);
  });

  it('requires authentication, redirects.manage, trusted Origin, and CSRF for mutations', async () => {
    await request(harness.app.getHttpServer())
      .get('/api/v1/admin/redirects')
      .expect(401);

    await request(harness.app.getHttpServer())
      .post('/api/v1/admin/redirects')
      .set('Cookie', harness.editor.cookie)
      .set('Origin', harness.origin)
      .set('X-CSRF-Token', harness.editor.csrf)
      .send({ sourcePath: '/old', destinationPath: '/new' })
      .expect(403);

    await request(harness.app.getHttpServer())
      .post('/api/v1/admin/redirects')
      .set('Cookie', harness.admin.cookie)
      .set('Origin', 'https://untrusted.example')
      .set('X-CSRF-Token', harness.admin.csrf)
      .send({ sourcePath: '/old', destinationPath: '/new' })
      .expect(403);

    await request(harness.app.getHttpServer())
      .post('/api/v1/admin/redirects')
      .set('Cookie', harness.admin.cookie)
      .set('Origin', harness.origin)
      .send({ sourcePath: '/old', destinationPath: '/new' })
      .expect(403);
  });
});

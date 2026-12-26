import { ApiException } from '../src/common/exceptions/api.exception';
import { createCmsE2eHarness } from './cms-e2e-support';

import request from 'supertest';

describe('Testimonials HTTP management (e2e)', () => {
  let harness: Awaited<ReturnType<typeof createCmsE2eHarness>>;

  beforeAll(async () => {
    harness = await createCmsE2eHarness();
  });

  afterAll(async () => {
    await harness.close();
  });

  it('creates and updates unpublished testimonials with strict request validation', async () => {
    const created = await request(harness.app.getHttpServer())
      .post('/api/v1/admin/testimonials')
      .set('Cookie', harness.admin.cookie)
      .set('Origin', harness.origin)
      .set('X-CSRF-Token', harness.admin.csrf)
      .send({
        customerName: 'Test fixture customer',
        testimonial: 'Automated integration test fixture text.',
        rating: 5,
      })
      .expect(201);
    expect(created.body.data.isApproved).toBe(false);
    expect(created.body.data.isVisible).toBe(false);

    await request(harness.app.getHttpServer())
      .post('/api/v1/admin/testimonials')
      .set('Cookie', harness.admin.cookie)
      .set('Origin', harness.origin)
      .set('X-CSRF-Token', harness.admin.csrf)
      .send({
        customerName: 'Test fixture customer',
        testimonial: 'Test-only.',
        unexpectedField: true,
      })
      .expect(400);

    await request(harness.app.getHttpServer())
      .patch('/api/v1/admin/testimonials/00000000-0000-4000-8000-000000000001')
      .set('Cookie', harness.admin.cookie)
      .set('Origin', harness.origin)
      .set('X-CSRF-Token', harness.admin.csrf)
      .send({ displayOrder: 2 })
      .expect(200);
  });

  it('publishes and unpublishes through permission-protected actions', async () => {
    await request(harness.app.getHttpServer())
      .post('/api/v1/admin/testimonials/testimonial-id/publish')
      .set('Cookie', harness.editor.cookie)
      .set('Origin', harness.origin)
      .set('X-CSRF-Token', harness.editor.csrf)
      .expect(403);

    const published = await request(harness.app.getHttpServer())
      .post('/api/v1/admin/testimonials/00000000-0000-4000-8000-000000000001/publish')
      .set('Cookie', harness.admin.cookie)
      .set('Origin', harness.origin)
      .set('X-CSRF-Token', harness.admin.csrf)
      .expect(201);
    expect(published.body.data.isVisible).toBe(true);

    const publicList = await request(harness.app.getHttpServer())
      .get('/api/v1/testimonials')
      .expect(200);
    expect(publicList.body.data).toEqual([]);

    const hidden = await request(harness.app.getHttpServer())
      .post('/api/v1/admin/testimonials/00000000-0000-4000-8000-000000000001/unpublish')
      .set('Cookie', harness.admin.cookie)
      .set('Origin', harness.origin)
      .set('X-CSRF-Token', harness.admin.csrf)
      .expect(201);
    expect(hidden.body.data.isVisible).toBe(false);
  });

  it('rejects explicit nulls for non-nullable patch fields and malformed booleans', async () => {
    await request(harness.app.getHttpServer())
      .patch('/api/v1/admin/testimonials/00000000-0000-4000-8000-000000000001')
      .set('Cookie', harness.admin.cookie)
      .set('Origin', harness.origin)
      .set('X-CSRF-Token', harness.admin.csrf)
      .send({ customerName: null })
      .expect(400);
    await request(harness.app.getHttpServer())
      .get('/api/v1/admin/testimonials?isApproved=not-a-boolean')
      .set('Cookie', harness.admin.cookie)
      .expect(400);
  });

  it('rejects invalid media references and missing CSRF tokens', async () => {
    harness.services.testimonials.create.mockRejectedValueOnce(
      new ApiException(400, 'VALIDATION_ERROR', 'Avatar must reference an eligible image'),
    );
    await request(harness.app.getHttpServer())
      .post('/api/v1/admin/testimonials')
      .set('Cookie', harness.admin.cookie)
      .set('Origin', harness.origin)
      .set('X-CSRF-Token', harness.admin.csrf)
      .send({
        customerName: 'Test fixture',
        testimonial: 'Automated test-only text.',
        avatarMediaId: '00000000-0000-4000-8000-000000000999',
      })
      .expect(400);

    await request(harness.app.getHttpServer())
      .post('/api/v1/admin/testimonials')
      .set('Cookie', harness.admin.cookie)
      .set('Origin', harness.origin)
      .send({
        customerName: 'Test fixture',
        testimonial: 'Automated test-only text.',
      })
      .expect(403);
  });
});

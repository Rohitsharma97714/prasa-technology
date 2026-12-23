import { ApiException } from '../src/common/exceptions/api.exception';
import { createCmsE2eHarness } from './cms-e2e-support';

import request from 'supertest';

describe('Media HTTP security (e2e)', () => {
  let harness: Awaited<ReturnType<typeof createCmsE2eHarness>>;

  beforeAll(async () => {
    harness = await createCmsE2eHarness();
  });

  afterAll(async () => {
    await harness.close();
  });

  it('accepts an authorized multipart upload and returns the service result', async () => {
    const response = await request(harness.app.getHttpServer())
      .post('/api/v1/admin/media/upload')
      .set('Cookie', harness.admin.cookie)
      .set('Origin', harness.origin)
      .set('X-CSRF-Token', harness.admin.csrf)
      .field('altText', 'Temporary fixture')
      .field('caption', 'An image caption')
      .field('visibility', 'PRIVATE')
      .attach('file', Buffer.from('mock-image'), {
        filename: 'fixture.png',
        contentType: 'image/png',
      })
      .expect(201);

    expect(response.body.data).toEqual({ id: 'media-uploaded', visibility: 'PRIVATE' });
    expect(harness.services.media.upload).toHaveBeenCalledTimes(1);
    expect(harness.services.media.upload.mock.calls[0]?.[0].originalname).toBe('fixture.png');
  });

  it('enforces authentication, permission, CSRF, and trusted-origin guards', async () => {
    await request(harness.app.getHttpServer())
      .get('/api/v1/admin/media')
      .expect(401);

    await request(harness.app.getHttpServer())
      .delete('/api/v1/admin/media/00000000-0000-4000-8000-000000000001')
      .set('Cookie', harness.editor.cookie)
      .set('Origin', harness.origin)
      .set('X-CSRF-Token', harness.editor.csrf)
      .expect(403);

    await request(harness.app.getHttpServer())
      .post('/api/v1/admin/media/upload')
      .set('Cookie', harness.admin.cookie)
      .set('Origin', harness.origin)
      .attach('file', Buffer.from('mock-image'), {
        filename: 'fixture.png',
        contentType: 'image/png',
      })
      .expect(403);

    await request(harness.app.getHttpServer())
      .post('/api/v1/admin/media/upload')
      .set('Cookie', harness.admin.cookie)
      .set('Origin', 'https://untrusted.example')
      .set('X-CSRF-Token', harness.admin.csrf)
      .attach('file', Buffer.from('mock-image'), {
        filename: 'fixture.png',
        contentType: 'image/png',
      })
      .expect(403);
  });

  it('maps unsupported formats and multipart size limits to safe HTTP errors', async () => {
    harness.services.media.upload.mockRejectedValueOnce(
      new ApiException(415, 'UNSUPPORTED_MEDIA_TYPE', 'Only supported images are accepted'),
    );
    await request(harness.app.getHttpServer())
      .post('/api/v1/admin/media/upload')
      .set('Cookie', harness.admin.cookie)
      .set('Origin', harness.origin)
      .set('X-CSRF-Token', harness.admin.csrf)
      .attach('file', Buffer.from('not-an-image'), {
        filename: 'fixture.png',
        contentType: 'image/png',
      })
      .expect(415);

    await request(harness.app.getHttpServer())
      .post('/api/v1/admin/media/upload')
      .set('Cookie', harness.admin.cookie)
      .set('Origin', harness.origin)
      .set('X-CSRF-Token', harness.admin.csrf)
      .attach('file', Buffer.alloc(5 * 1024 * 1024 + 1), {
        filename: 'oversized.png',
        contentType: 'image/png',
      })
      .expect(413);
  });

  it('bounds simultaneous uploads before multipart parsing', async () => {
    const pending: Array<(value: { id: string; visibility: string }) => void> = [];
    harness.services.media.upload.mockImplementation(
      () =>
        new Promise((resolve) => {
          pending.push(resolve);
        }),
    );
    const startUpload = () =>
      request(harness.app.getHttpServer())
        .post('/api/v1/admin/media/upload')
        .set('Cookie', harness.admin.cookie)
        .set('Origin', harness.origin)
        .set('X-CSRF-Token', harness.admin.csrf)
        .attach('file', Buffer.from('mock-image'), {
          filename: 'fixture.png',
          contentType: 'image/png',
        })
        .then((response) => response);
    const waitForPending = async (count: number) => {
      for (let attempt = 0; attempt < 100 && pending.length < count; attempt += 1) {
        await new Promise((resolve) => setTimeout(resolve, 5));
      }
      expect(pending).toHaveLength(count);
    };

    const first = startUpload();
    await waitForPending(1);
    const second = startUpload();
    await waitForPending(2);
    await request(harness.app.getHttpServer())
      .post('/api/v1/admin/media/upload')
      .set('Cookie', harness.admin.cookie)
      .set('Origin', harness.origin)
      .set('X-CSRF-Token', harness.admin.csrf)
      .attach('file', Buffer.from('mock-image'), {
        filename: 'fixture.png',
        contentType: 'image/png',
      })
      .expect(429);

    pending.splice(0).forEach((resolve) => resolve({ id: 'media-ready', visibility: 'PRIVATE' }));
    await expect(Promise.all([first, second])).resolves.toHaveLength(2);
    harness.services.media.upload.mockResolvedValue({
      id: 'media-uploaded',
      visibility: 'PRIVATE',
    });
  });

  it('serves public and private media with safe stream headers and protects deletion', async () => {
    await request(harness.app.getHttpServer())
      .get('/api/v1/media?visibility=PRIVATE')
      .expect(400);
    await request(harness.app.getHttpServer())
      .get('/api/v1/media?mediaType=DOCUMENT')
      .expect(400);

    const publicResponse = await request(harness.app.getHttpServer())
      .get('/api/v1/media/00000000-0000-4000-8000-000000000010/content')
      .expect(200);
    expect(publicResponse.headers['content-type']).toMatch(/image\/png/);
    expect(publicResponse.headers['content-length']).toBe('10');
    expect(publicResponse.headers['content-disposition']).toBe(
      'inline; filename="00000000-0000-4000-8000-000000000011"',
    );
    expect(publicResponse.headers['x-content-type-options']).toBe('nosniff');
    expect(publicResponse.headers['cache-control']).toBe('no-store');

    harness.services.media.getPublic.mockRejectedValueOnce(
      new ApiException(404, 'RESOURCE_NOT_FOUND', 'Media not found'),
    );
    await request(harness.app.getHttpServer())
      .get('/api/v1/media/00000000-0000-4000-8000-000000000012')
      .expect(404);

    const privateResponse = await request(harness.app.getHttpServer())
      .get('/api/v1/admin/media/00000000-0000-4000-8000-000000000012/content')
      .set('Cookie', harness.editor.cookie)
      .expect(200);
    expect(privateResponse.headers['cache-control']).toBe('no-store');

    harness.services.media.update.mockResolvedValueOnce({
      id: 'media-public',
      altText: 'Updated fixture',
    });
    await request(harness.app.getHttpServer())
      .patch('/api/v1/admin/media/00000000-0000-4000-8000-000000000010')
      .set('Cookie', harness.admin.cookie)
      .set('Origin', harness.origin)
      .set('X-CSRF-Token', harness.admin.csrf)
      .send({ altText: 'Updated fixture' })
      .expect(200);

    harness.services.media.delete.mockRejectedValueOnce(
      new ApiException(409, 'RESOURCE_CONFLICT', 'Referenced media cannot be deleted'),
    );
    await request(harness.app.getHttpServer())
      .delete('/api/v1/admin/media/00000000-0000-4000-8000-000000000010')
      .set('Cookie', harness.admin.cookie)
      .set('Origin', harness.origin)
      .set('X-CSRF-Token', harness.admin.csrf)
      .expect(409);

    expect(harness.services.media.openPublicContent).toHaveBeenCalled();
    expect(harness.services.media.openAdminContent).toHaveBeenCalled();
  });
});

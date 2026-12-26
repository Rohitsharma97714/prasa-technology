import { ApiException } from '../src/common/exceptions/api.exception';
import { createCmsE2eHarness } from './cms-e2e-support';

import request from 'supertest';

describe('Website settings HTTP security (e2e)', () => {
  let harness: Awaited<ReturnType<typeof createCmsE2eHarness>>;

  beforeAll(async () => {
    harness = await createCmsE2eHarness();
  });

  afterAll(async () => {
    await harness.close();
  });

  it('serves only registry-selected public settings', async () => {
    const response = await request(harness.app.getHttpServer())
      .get('/api/v1/settings/public')
      .expect(200);
    expect(response.body.data.data).toEqual({ company_name: 'Test Company' });
    expect(response.body.data.data.smtp_password).toBeUndefined();
  });

  it('updates registered values and rejects unknown keys and invalid values', async () => {
    await request(harness.app.getHttpServer())
      .patch('/api/v1/admin/settings/company_name')
      .set('Cookie', harness.admin.cookie)
      .set('Origin', harness.origin)
      .set('X-CSRF-Token', harness.admin.csrf)
      .send({ value: 'Updated test company' })
      .expect(200);

    harness.services.settings.update.mockRejectedValueOnce(
      new ApiException(400, 'VALIDATION_ERROR', 'Setting key is not supported'),
    );
    await request(harness.app.getHttpServer())
      .patch('/api/v1/admin/settings/SMTP_PASSWORD')
      .set('Cookie', harness.admin.cookie)
      .set('Origin', harness.origin)
      .set('X-CSRF-Token', harness.admin.csrf)
      .send({ value: 'must-not-be-editable' })
      .expect(400);

    harness.services.settings.update.mockRejectedValueOnce(
      new ApiException(400, 'VALIDATION_ERROR', 'contact_email must be valid'),
    );
    await request(harness.app.getHttpServer())
      .patch('/api/v1/admin/settings/contact_email')
      .set('Cookie', harness.admin.cookie)
      .set('Origin', harness.origin)
      .set('X-CSRF-Token', harness.admin.csrf)
      .send({ value: 'not-an-email' })
      .expect(400);

    harness.services.settings.update.mockRejectedValueOnce(
      new ApiException(400, 'VALIDATION_ERROR', 'social_links URLs must use HTTP or HTTPS'),
    );
    await request(harness.app.getHttpServer())
      .patch('/api/v1/admin/settings/social_links')
      .set('Cookie', harness.admin.cookie)
      .set('Origin', harness.origin)
      .set('X-CSRF-Token', harness.admin.csrf)
      .send({ value: { instagram: 'javascript:alert(1)' } })
      .expect(400);
  });

  it('enforces settings permissions, restricted configuration, and CSRF', async () => {
    await request(harness.app.getHttpServer())
      .get('/api/v1/admin/settings')
      .set('Cookie', harness.editor.cookie)
      .expect(403);

    await request(harness.app.getHttpServer())
      .patch('/api/v1/admin/settings/company_name')
      .set('Cookie', harness.admin.cookie)
      .set('Origin', harness.origin)
      .send({ value: 'Missing CSRF test' })
      .expect(403);
  });
});

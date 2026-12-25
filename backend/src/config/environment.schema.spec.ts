import { environmentSchema } from './environment.schema';

const validEnvironment = {
  DATABASE_URL: 'postgresql://test:test@localhost:5432/prasa_test',
  SESSION_SECRET: 's'.repeat(32),
  REVALIDATION_SECRET: 'r'.repeat(32),
};

describe('environmentSchema', () => {
  it('accepts a valid environment and applies defaults', () => {
    const { error, value } = environmentSchema.validate(validEnvironment);

    expect(error).toBeUndefined();
    expect(value.NODE_ENV).toBe('development');
    expect(value.PORT).toBe(4000);
    expect(value.STORAGE_PROVIDER).toBe('local');
    expect(value.MEDIA_MAX_UPLOAD_BYTES).toBe(5 * 1024 * 1024);
    expect(value.MEDIA_MAX_IMAGE_PIXELS).toBe(40_000_000);
    expect(value.SESSION_COOKIE_NAME).toBe('prasa_admin_session');
    expect(value.SESSION_IDLE_TIMEOUT_MINUTES).toBe(30);
    expect(value.SESSION_ABSOLUTE_TIMEOUT_HOURS).toBe(8);
    expect(value.ENQUIRIES_ENABLED).toBe(false);
    expect(value.ENQUIRY_NOTIFICATION_DELIVERY_ENABLED).toBe(false);
    expect(value.PASSWORD_RESET_DELIVERY_ENABLED).toBe(false);
  });

  it('rejects missing secrets and malformed database URLs', () => {
    expect(
      environmentSchema.validate({
        ...validEnvironment,
        SESSION_SECRET: 'short',
      }).error,
    ).toBeDefined();
    expect(
      environmentSchema.validate({
        ...validEnvironment,
        DATABASE_URL: 'not-a-database-url',
      }).error,
    ).toBeDefined();
  });

  it('accepts only a valid HTTP(S) frontend origin', () => {
    const origin = 'https://frontend.example.test';
    const { error, value } = environmentSchema.validate({
      ...validEnvironment,
      FRONTEND_URL: `${origin}/`,
    });

    expect(error).toBeUndefined();
    expect(value.FRONTEND_URL).toBe(origin);
    expect(
      environmentSchema.validate({
        ...validEnvironment,
        FRONTEND_URL: `${origin}/admin`,
      }).error,
    ).toBeDefined();
  });

  it('rejects enabling password reset without complete SMTP configuration', () => {
    expect(
      environmentSchema.validate({
        ...validEnvironment,
        PASSWORD_RESET_DELIVERY_ENABLED: true,
      }).error,
    ).toBeDefined();
  });

  it('does not require optional SMTP or storage credentials', () => {
    const { error } = environmentSchema.validate(validEnvironment);

    expect(error).toBeUndefined();
  });

  it('rejects unsupported production or public-directory media storage', () => {
    expect(
      environmentSchema.validate({
        ...validEnvironment,
        NODE_ENV: 'production',
      }).error,
    ).toBeDefined();
    expect(
      environmentSchema.validate({
        ...validEnvironment,
        STORAGE_LOCAL_ROOT: './public/media',
      }).error,
    ).toBeDefined();
    expect(
      environmentSchema.validate({
        ...validEnvironment,
        STORAGE_LOCAL_ROOT: '../frontend/public/media',
      }).error,
    ).toBeDefined();
    expect(
      environmentSchema.validate({
        ...validEnvironment,
        STORAGE_PROVIDER: 's3',
      }).error,
    ).toBeDefined();
  });
});

describe('production configuration gate', () => {
  const storage = {
    STORAGE_PROVIDER: 's3',
    STORAGE_BUCKET: 'prasa-isolated-test',
    STORAGE_REGION: 'test-region',
    STORAGE_ACCESS_KEY: 'test-only-access-key',
    STORAGE_SECRET_KEY: 'test-only-secret-key',
    STORAGE_ENDPOINT: 'https://storage.example.test',
  };
  const production = {
    ...validEnvironment,
    ...storage,
    NODE_ENV: 'production',
    DATABASE_URL: 'postgresql://runtime:test@db.example.test:5432/prasa_production?sslmode=verify-full',
    FRONTEND_URL: 'https://site.example.test',
    SESSION_SECRET: 'a1'.repeat(32),
    REVALIDATION_SECRET: 'b2'.repeat(32),
    PRODUCTION_DEPLOYMENT_APPROVED: true,
  };
  it('accepts complete explicitly approved production configuration', () => {
    expect(environmentSchema.validate(production).error).toBeUndefined();
  });
  it.each([
    { PRODUCTION_DEPLOYMENT_APPROVED: false },
    { DATABASE_URL: validEnvironment.DATABASE_URL },
    { DATABASE_URL: 'postgresql://runtime:test@db.example.test:5432/prasa_production?sslmode=require' },
    { DATABASE_URL: 'postgresql://runtime:test@db.example.test:5432/prasa_db?sslmode=verify-full' },
    { STORAGE_PROVIDER: 'local' },
    { STORAGE_BUCKET: '' },
    { STORAGE_SECRET_KEY: '' },
    { STORAGE_ENDPOINT: 'http://storage.example.test' },
    { STORAGE_ENDPOINT: 'https://user:password@storage.example.test' },
    { FRONTEND_URL: 'http://localhost:3000' },
    { REVALIDATION_SECRET: production.SESSION_SECRET },
    { SESSION_SECRET: 'replace-with-at-least-32-random-characters' },
    { ENQUIRY_NOTIFICATION_DELIVERY_ENABLED: true },
  ])('rejects incomplete or unsafe production settings %#', (change) => {
    expect(environmentSchema.validate({ ...production, ...change }).error).toBeDefined();
  });
  it('allows HTTP only for loopback development storage', () => {
    expect(environmentSchema.validate({
      ...validEnvironment, ...storage, STORAGE_ENDPOINT: 'http://127.0.0.1:9000',
    }).error).toBeUndefined();
    expect(environmentSchema.validate({
      ...validEnvironment, ...storage, STORAGE_ENDPOINT: 'http://storage.example.test',
    }).error).toBeDefined();
  });
});

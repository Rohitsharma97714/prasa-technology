import Joi from 'joi';
import path from 'node:path';

const MAX_MEDIA_UPLOAD_BYTES = 5 * 1024 * 1024;
const MAX_MEDIA_IMAGE_PIXELS = 40_000_000;

export const environmentSchema = Joi.object({
  NODE_ENV: Joi.string()
    .valid('development', 'test', 'production')
    .default('development'),
  PORT: Joi.number().port().default(4000),
  PRODUCTION_DEPLOYMENT_APPROVED: Joi.boolean().default(false),
  DATABASE_URL: Joi.string()
    .uri({ scheme: ['postgres', 'postgresql'] })
    .required(),
  FRONTEND_URL: Joi.string()
    .uri({ scheme: ['http', 'https'] })
    .custom((value, helpers) => {
      const origin = new URL(value);
      if (
        origin.username ||
        origin.password ||
        (origin.pathname !== '' && origin.pathname !== '/') ||
        origin.search ||
        origin.hash
      ) {
        return helpers.error('string.uri');
      }

      return origin.origin;
    })
    .default('http://localhost:3000'),
  SESSION_COOKIE_NAME: Joi.string()
    .pattern(/^[A-Za-z0-9_-]{1,64}$/)
    .default('prasa_admin_session'),
  SESSION_IDLE_TIMEOUT_MINUTES: Joi.number()
    .integer()
    .min(1)
    .max(480)
    .default(30),
  SESSION_ABSOLUTE_TIMEOUT_HOURS: Joi.number()
    .integer()
    .min(1)
    .max(24)
    .default(8),
  AUTH_LOGIN_ACCOUNT_LIMIT: Joi.number().integer().min(1).max(20).default(5),
  AUTH_LOGIN_ACCOUNT_WINDOW_MINUTES: Joi.number()
    .integer()
    .min(1)
    .max(120)
    .default(15),
  PASSWORD_RESET_TOKEN_TTL_MINUTES: Joi.number()
    .integer()
    .min(5)
    .max(60)
    .default(30),
  PASSWORD_RESET_DELIVERY_ENABLED: Joi.boolean().default(false),
  ENQUIRIES_ENABLED: Joi.boolean().default(false),
  ENQUIRY_NOTIFICATION_DELIVERY_ENABLED: Joi.boolean().default(false),
  RESET_TOKEN_PAYLOAD_ENCRYPTION_KEY: Joi.string().allow('').default(''),
  SESSION_SECRET: Joi.string().min(32).required(),
  REVALIDATION_SECRET: Joi.string().min(32).required(),
  SMTP_HOST: Joi.string().allow('').default(''),
  SMTP_PORT: Joi.number().port().default(587),
  SMTP_USER: Joi.string().allow('').default(''),
  SMTP_PASSWORD: Joi.string().allow('').default(''),
  SMTP_SECURE: Joi.boolean().default(false),
  SMTP_CONNECTION_TIMEOUT_MS: Joi.number().integer().min(1000).max(60000).default(10000),
  SMTP_GREETING_TIMEOUT_MS: Joi.number().integer().min(1000).max(60000).default(10000),
  SMTP_SOCKET_TIMEOUT_MS: Joi.number().integer().min(1000).max(120000).default(20000),
  EMAIL_WORKER_INTERVAL_MS: Joi.number().integer().min(10000).max(3600000).default(30000),
  MAIL_FROM: Joi.string().email().allow('').default(''),
  ENQUIRY_NOTIFICATION_EMAIL: Joi.string()
    .email()
    .allow('')
    .default(''),
  STORAGE_PROVIDER: Joi.string().valid('local', 's3').default('local'),
  STORAGE_LOCAL_ROOT: Joi.string().min(1).default('../.local-storage/media'),
  MEDIA_MAX_UPLOAD_BYTES: Joi.number()
    .integer()
    .min(1024)
    .max(MAX_MEDIA_UPLOAD_BYTES)
    .default(MAX_MEDIA_UPLOAD_BYTES),
  MEDIA_MAX_IMAGE_PIXELS: Joi.number()
    .integer()
    .min(1_000_000)
    .max(MAX_MEDIA_IMAGE_PIXELS)
    .default(MAX_MEDIA_IMAGE_PIXELS),
  STORAGE_BUCKET: Joi.string().allow('').default(''),
  STORAGE_REGION: Joi.string().allow('').default(''),
  STORAGE_ENDPOINT: Joi.string().allow('').default(''),
  STORAGE_FORCE_PATH_STYLE: Joi.boolean().default(false),
  STORAGE_SESSION_TOKEN: Joi.string().allow('').default(''),
  STORAGE_ACCESS_KEY: Joi.string().allow('').default(''),
  STORAGE_SECRET_KEY: Joi.string().allow('').default(''),
}).unknown(true).custom((value, helpers) => {
  if (value.PASSWORD_RESET_DELIVERY_ENABLED) {
    let keyValid = false;
    try {
      keyValid =
        typeof value.RESET_TOKEN_PAYLOAD_ENCRYPTION_KEY === 'string' &&
        Buffer.from(value.RESET_TOKEN_PAYLOAD_ENCRYPTION_KEY, 'base64').length === 32;
    } catch {
      keyValid = false;
    }
    const missing =
      !value.SMTP_HOST ||
      !value.MAIL_FROM ||
      !keyValid ||
      Boolean(value.SMTP_USER) !== Boolean(value.SMTP_PASSWORD);
    if (missing) return helpers.error('any.invalid');
  }
  if (value.ENQUIRY_NOTIFICATION_DELIVERY_ENABLED &&
      (!value.SMTP_HOST || !value.MAIL_FROM || !value.ENQUIRY_NOTIFICATION_EMAIL ||
       Boolean(value.SMTP_USER) !== Boolean(value.SMTP_PASSWORD))) {
    return helpers.error('any.invalid');
  }

  if (value.NODE_ENV === 'production') {
    // Explicit operator gate: templates must not accidentally launch a live
    // environment. This is not a replacement for the documented release review.
    const validSecret = (secret: string) => /^[a-f0-9]{64}$/.test(secret);
    const database = new URL(value.DATABASE_URL);
    const databaseName = decodeURIComponent(database.pathname.slice(1));
    if (!value.PRODUCTION_DEPLOYMENT_APPROVED ||
        !databaseName || ['prasa_db', 'prasa_test'].includes(databaseName.toLowerCase()) ||
        database.searchParams.getAll('sslmode').length !== 1 ||
        database.searchParams.get('sslmode') !== 'verify-full' ||
        database.searchParams.has('ssl') ||
        new URL(value.FRONTEND_URL).protocol !== 'https:' ||
        value.STORAGE_PROVIDER !== 's3' ||
        !validSecret(value.SESSION_SECRET) ||
        !validSecret(value.REVALIDATION_SECRET) ||
        value.SESSION_SECRET === value.REVALIDATION_SECRET) {
      return helpers.error('any.invalid');
    }
    if (value.PASSWORD_RESET_DELIVERY_ENABLED || value.ENQUIRY_NOTIFICATION_DELIVERY_ENABLED) {
      if (!value.SMTP_USER || !value.SMTP_PASSWORD) {
        return helpers.error('any.invalid');
      }
    }
  }

  if (value.STORAGE_PROVIDER === 's3') {
    if (!value.STORAGE_BUCKET || !value.STORAGE_REGION ||
        !value.STORAGE_ACCESS_KEY || !value.STORAGE_SECRET_KEY) {
      return helpers.error('any.invalid');
    }
    if (value.STORAGE_ENDPOINT) {
      try {
        const endpoint = new URL(value.STORAGE_ENDPOINT);
        const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(endpoint.hostname);
        const safeProtocol = endpoint.protocol === 'https:' ||
          (value.NODE_ENV !== 'production' && loopback && endpoint.protocol === 'http:');
        if (!safeProtocol || endpoint.username || endpoint.password ||
            endpoint.pathname !== '/' || endpoint.search || endpoint.hash) {
          return helpers.error('any.invalid');
        }
      } catch {
        return helpers.error('any.invalid');
      }
    }
    return value;
  }

  const storageRoot = path.resolve(process.cwd(), value.STORAGE_LOCAL_ROOT);
  const publicRoots = [
    path.resolve(process.cwd(), 'public'),
    path.resolve(process.cwd(), '../frontend/public'),
    path.resolve(process.cwd(), 'frontend/public'),
  ];
  if (publicRoots.some((publicRoot) => {
    const relative = path.relative(publicRoot, storageRoot);
    return relative === '' || (!relative.startsWith(`..${path.sep}`) && relative !== '..' && !path.isAbsolute(relative));
  })) {
    return helpers.error('any.invalid');
  }
  return value;
});

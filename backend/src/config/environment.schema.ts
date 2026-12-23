import Joi from 'joi';

export const environmentSchema = Joi.object({
  NODE_ENV: Joi.string()
    .valid('development', 'test', 'production')
    .default('development'),
  PORT: Joi.number().port().default(4000),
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
  STORAGE_BUCKET: Joi.string().allow('').default(''),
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
  return value;
});

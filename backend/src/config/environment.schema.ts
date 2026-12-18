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
  SESSION_SECRET: Joi.string().min(32).required(),
  REVALIDATION_SECRET: Joi.string().min(32).required(),
  SMTP_HOST: Joi.string().allow('').default(''),
  SMTP_PORT: Joi.number().port().default(587),
  SMTP_USER: Joi.string().allow('').default(''),
  SMTP_PASSWORD: Joi.string().allow('').default(''),
  MAIL_FROM: Joi.string().email().allow('').default(''),
  ENQUIRY_NOTIFICATION_EMAIL: Joi.string()
    .email()
    .allow('')
    .default(''),
  STORAGE_PROVIDER: Joi.string().valid('local', 's3').default('local'),
  STORAGE_BUCKET: Joi.string().allow('').default(''),
  STORAGE_ACCESS_KEY: Joi.string().allow('').default(''),
  STORAGE_SECRET_KEY: Joi.string().allow('').default(''),
}).unknown(true);

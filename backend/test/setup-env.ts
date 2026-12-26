// Mocked HTTP tests must never inherit live enquiry or email delivery flags.
process.env.NODE_ENV = 'test';
process.env.ENQUIRIES_ENABLED = 'false';
process.env.ENQUIRY_NOTIFICATION_DELIVERY_ENABLED = 'false';
process.env.PASSWORD_RESET_DELIVERY_ENABLED = 'false';
process.env.STORAGE_PROVIDER = 'local';
process.env.PORT = '4000';
process.env.DATABASE_URL =
  'postgresql://test:test@localhost:5432/prasa_test';
process.env.FRONTEND_URL = 'http://localhost:3000';
process.env.SESSION_SECRET = 'test-session-secret-at-least-32-characters';
process.env.REVALIDATION_SECRET =
  'test-revalidation-secret-at-least-32-characters';

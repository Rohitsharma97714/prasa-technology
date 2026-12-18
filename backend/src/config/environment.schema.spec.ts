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

  it('does not require optional SMTP or storage credentials', () => {
    const { error } = environmentSchema.validate(validEnvironment);

    expect(error).toBeUndefined();
  });
});

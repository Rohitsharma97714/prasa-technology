import { ConfigService } from '@nestjs/config';

import { ApiException } from '../../../common/exceptions/api.exception';
import { LoginAttemptLimiter } from './login-attempt-limiter';

describe('LoginAttemptLimiter', () => {
  function createLimiter(limit = 2): LoginAttemptLimiter {
    const config = {
      getOrThrow: (name: string) =>
        name === 'SESSION_SECRET'
          ? 'test-session-secret-at-least-32-characters'
          : name === 'AUTH_LOGIN_ACCOUNT_LIMIT'
            ? limit
            : 15,
    } as ConfigService;
    return new LoginAttemptLimiter(config);
  }

  it('limits repeated failures for an account across IPs without locking other accounts', () => {
    const limiter = createLimiter();

    limiter.recordFailure('admin@example.test');
    limiter.recordFailure('admin@example.test');

    expect(() =>
      limiter.assertAllowed('admin@example.test'),
    ).toThrow(ApiException);
    expect(() =>
      limiter.assertAllowed('other@example.test'),
    ).not.toThrow();
  });

  it('expires counters and bounds retained account entries', () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-01-01T00:00:00.000Z'));

    try {
      const limiter = createLimiter(1);
      limiter.recordFailure('admin@example.test');
      expect(() => limiter.assertAllowed('admin@example.test')).toThrow(
        ApiException,
      );

      jest.advanceTimersByTime(15 * 60 * 1000);
      expect(() => limiter.assertAllowed('admin@example.test')).not.toThrow();

      limiter.recordFailure('admin@example.test');
      for (let index = 0; index < 10_000; index += 1) {
        limiter.recordFailure(`account-${index}@example.test`);
      }

      expect(() => limiter.assertAllowed('admin@example.test')).not.toThrow();
    } finally {
      jest.useRealTimers();
    }
  });
});

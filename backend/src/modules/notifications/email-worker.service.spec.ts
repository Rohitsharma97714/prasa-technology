import { emailRetryDelayMs } from './email-worker.service';

describe('Email retry calculation', () => {
  it('calculates exponential delays for total attempts', () => {
    expect(emailRetryDelayMs(1, 0)).toBe(30_000);
    expect(emailRetryDelayMs(2, 0)).toBe(60_000);
    expect(emailRetryDelayMs(3, 0)).toBe(120_000);
    expect(emailRetryDelayMs(4, 0)).toBe(240_000);
  });

  it('includes bounded jitter only at positive attempt boundaries', () => {
    expect(emailRetryDelayMs(5, 4_000)).toBe(484_000);
  });
});

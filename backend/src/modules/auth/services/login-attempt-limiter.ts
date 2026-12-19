import { createHmac } from 'node:crypto';

import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { ApiException } from '../../../common/exceptions/api.exception';

interface AttemptWindow {
  count: number;
  expiresAt: number;
}

@Injectable()
export class LoginAttemptLimiter {
  private readonly secret: string;
  private readonly limit: number;
  private readonly windowMs: number;
  private readonly attempts = new Map<string, AttemptWindow>();
  private readonly maxEntries = 10_000;

  constructor(config: ConfigService) {
    this.secret = config.getOrThrow<string>('SESSION_SECRET');
    this.limit = config.getOrThrow<number>('AUTH_LOGIN_ACCOUNT_LIMIT');
    this.windowMs =
      config.getOrThrow<number>('AUTH_LOGIN_ACCOUNT_WINDOW_MINUTES') * 60_000;
  }

  assertAllowed(email: string): void {
    const key = this.createKey(email);
    const entry = this.attempts.get(key);
    if (!entry || entry.expiresAt <= Date.now()) {
      this.attempts.delete(key);
      return;
    }

    if (entry.count >= this.limit) {
      throw new ApiException(
        429,
        'RATE_LIMIT_EXCEEDED',
        'Too many authentication attempts',
      );
    }
  }

  recordFailure(email: string): void {
    this.pruneExpired();
    const key = this.createKey(email);
    const now = Date.now();
    const existing = this.attempts.get(key);
    if (existing && existing.expiresAt > now) {
      existing.count += 1;
      return;
    }

    if (this.attempts.size >= this.maxEntries) {
      const oldestKey = this.attempts.keys().next().value;
      if (oldestKey) {
        this.attempts.delete(oldestKey);
      }
    }

    this.attempts.set(key, { count: 1, expiresAt: now + this.windowMs });
  }

  clear(email: string): void {
    this.attempts.delete(this.createKey(email));
  }

  private createKey(email: string): string {
    return createHmac('sha256', this.secret)
      .update(`account:${email}`)
      .digest('hex');
  }

  private pruneExpired(): void {
    const now = Date.now();
    for (const [key, entry] of this.attempts) {
      if (entry.expiresAt > now) {
        break;
      }

      this.attempts.delete(key);
    }
  }
}

import {
  createHash,
  createHmac,
  randomBytes,
  timingSafeEqual,
} from 'node:crypto';

import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { CookieOptions, Response } from 'express';

import {
  PRE_AUTH_CSRF_COOKIE_NAME,
  PRE_AUTH_CSRF_TTL_MS,
} from '../constants/auth.constants';

@Injectable()
export class CsrfService {
  private readonly secret: string;
  private readonly cookieOptions: CookieOptions;

  constructor(config: ConfigService) {
    this.secret = config.getOrThrow<string>('SESSION_SECRET');
    this.cookieOptions = {
      httpOnly: true,
      secure: config.getOrThrow<string>('NODE_ENV') === 'production',
      sameSite: 'lax',
      path: '/',
    };
  }

  issuePreAuthToken(response: Response, existingNonce?: string): string {
    const nonce =
      typeof existingNonce === 'string' &&
      /^[A-Za-z0-9_-]{40,64}$/.test(existingNonce)
        ? existingNonce
        : randomBytes(32).toString('base64url');

    response.cookie(PRE_AUTH_CSRF_COOKIE_NAME, nonce, {
      ...this.cookieOptions,
      maxAge: PRE_AUTH_CSRF_TTL_MS,
    });

    return this.sign(`pre-auth:${nonce}`);
  }

  tokenForSessionHash(tokenHash: string): string {
    return this.sign(`session:${tokenHash}`);
  }

  matchesSessionHash(tokenHash: string, suppliedToken: unknown): boolean {
    return this.matches(this.sign(`session:${tokenHash}`), suppliedToken);
  }

  verifyPreAuthToken(nonce: unknown, suppliedToken: unknown): boolean {
    return (
      typeof nonce === 'string' &&
      /^[A-Za-z0-9_-]{40,64}$/.test(nonce) &&
      this.matches(this.sign(`pre-auth:${nonce}`), suppliedToken)
    );
  }

  verifySessionToken(rawSessionToken: unknown, suppliedToken: unknown): boolean {
    if (
      typeof rawSessionToken !== 'string' ||
      rawSessionToken.length > 128 ||
      rawSessionToken.length === 0
    ) {
      return false;
    }

    const tokenHash = createHash('sha256').update(rawSessionToken).digest('hex');
    return this.matches(this.sign(`session:${tokenHash}`), suppliedToken);
  }

  clearPreAuthCookie(response: Response): void {
    response.clearCookie(PRE_AUTH_CSRF_COOKIE_NAME, this.cookieOptions);
  }

  private sign(value: string): string {
    return createHmac('sha256', this.secret).update(value).digest('base64url');
  }

  private matches(expected: string, supplied: unknown): boolean {
    if (typeof supplied !== 'string' || supplied.length > 128) {
      return false;
    }

    const expectedBytes = Buffer.from(expected);
    const suppliedBytes = Buffer.from(supplied);
    return (
      expectedBytes.length === suppliedBytes.length &&
      timingSafeEqual(expectedBytes, suppliedBytes)
    );
  }
}

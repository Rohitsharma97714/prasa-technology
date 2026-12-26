import { createHash } from 'node:crypto';

import type { ConfigService } from '@nestjs/config';
import type { Response } from 'express';

import { CsrfGuard } from '../guards/csrf.guard';
import { CsrfService } from './csrf.service';

describe('CsrfService', () => {
  const config = {
    getOrThrow: (name: string) =>
      name === 'SESSION_SECRET'
        ? 'test-session-secret-at-least-32-characters'
        : 'test',
  } as ConfigService;
  const service = new CsrfService(config);

  it('issues a pre-auth token bound to its HttpOnly cookie nonce', () => {
    const cookie = jest.fn();
    const response = {
      cookie,
      clearCookie: jest.fn(),
    } as unknown as Response;
    const token = service.issuePreAuthToken(response);
    const nonce = cookie.mock.calls[0]?.[1] as string;

    expect(cookie).toHaveBeenCalledWith(
      'prasa_pre_auth_csrf',
      nonce,
      expect.objectContaining({ httpOnly: true, sameSite: 'lax', path: '/' }),
    );
    expect(service.verifyPreAuthToken(nonce, token)).toBe(true);
    expect(service.verifyPreAuthToken(`${nonce}x`, token)).toBe(false);
  });

  it('binds authenticated CSRF tokens to one session token hash', () => {
    const firstSessionToken = 'first opaque session token';
    const firstSessionHash = createHash('sha256')
      .update(firstSessionToken)
      .digest('hex');
    const token = service.tokenForSessionHash(firstSessionHash);

    expect(service.verifySessionToken(firstSessionToken, token)).toBe(true);
    expect(service.verifySessionToken('another session token', token)).toBe(
      false,
    );
  });

  it('rejects unsafe requests without the trusted Origin and token pair', () => {
    const guard = new CsrfGuard(
      {
        getOrThrow: (name: string) =>
          name === 'FRONTEND_URL'
            ? 'http://localhost:3000'
            : 'prasa_admin_session',
      } as ConfigService,
      service,
    );
    const request = {
      method: 'POST',
      get: (name: string) =>
        name === 'origin' ? undefined : 'invalid-token',
      cookies: {},
    };
    const context = {
      switchToHttp: () => ({ getRequest: () => request }),
    } as never;

    expect(() => guard.canActivate(context)).toThrow();
  });
});

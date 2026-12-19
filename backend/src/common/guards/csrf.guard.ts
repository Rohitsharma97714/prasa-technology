import {
  CanActivate,
  ExecutionContext,
  Injectable,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import {
  PRE_AUTH_CSRF_COOKIE_NAME,
} from '../constants/auth.constants';
import { ApiException } from '../exceptions/api.exception';
import type { AuthenticatedRequest } from '../types/auth.types';
import { CsrfService } from '../services/csrf.service';

@Injectable()
export class CsrfGuard implements CanActivate {
  private readonly trustedOrigin: string;
  private readonly sessionCookieName: string;

  constructor(
    config: ConfigService,
    private readonly csrf: CsrfService,
  ) {
    this.trustedOrigin = config.getOrThrow<string>('FRONTEND_URL');
    this.sessionCookieName = config.getOrThrow<string>('SESSION_COOKIE_NAME');
  }

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method)) {
      return true;
    }

    if (request.get('origin') !== this.trustedOrigin) {
      throw new ApiException(
        403,
        'CSRF_VALIDATION_FAILED',
        'Request origin is not trusted',
      );
    }

    const suppliedToken = request.get('x-csrf-token');
    const valid = request.auth
      ? this.csrf.matchesSessionHash(request.auth.session.tokenHash, suppliedToken)
      : this.csrf.verifySessionToken(
            request.cookies?.[this.sessionCookieName],
            suppliedToken,
          ) ||
          this.csrf.verifyPreAuthToken(
            request.cookies?.[PRE_AUTH_CSRF_COOKIE_NAME],
            suppliedToken,
          );

    if (!valid) {
      throw new ApiException(
        403,
        'CSRF_VALIDATION_FAILED',
        'A valid CSRF token is required',
      );
    }

    return true;
  }
}

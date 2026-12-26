import {
  CanActivate,
  ExecutionContext,
  Injectable,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';

import { ApiException } from '../exceptions/api.exception';
import { PUBLIC_ROUTE_KEY } from '../constants/auth.constants';
import type { AuthenticatedRequest } from '../types/auth.types';
import { SessionService } from '../../modules/auth/services/session.service';

@Injectable()
export class SessionAuthGuard implements CanActivate {
  private readonly cookieName: string;

  constructor(
    private readonly reflector: Reflector,
    private readonly config: ConfigService,
    private readonly sessions: SessionService,
  ) {
    this.cookieName = this.config.getOrThrow<string>('SESSION_COOKIE_NAME');
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(
      PUBLIC_ROUTE_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = request.cookies?.[this.cookieName];
    if (typeof token !== 'string' || token.length === 0) {
      throw new ApiException(
        401,
        'AUTHENTICATION_REQUIRED',
        'Authentication is required',
      );
    }

    const auth = await this.sessions.resolve(token);
    if (!auth) {
      throw new ApiException(401, 'SESSION_EXPIRED', 'Session is invalid or expired');
    }

    request.auth = auth;
    return true;
  }
}

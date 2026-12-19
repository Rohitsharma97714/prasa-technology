import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import {
  AUTHENTICATED_ONLY_KEY,
  PUBLIC_ROUTE_KEY,
  REQUIRED_PERMISSIONS_KEY,
} from '../constants/auth.constants';
import type { AuthenticatedRequest } from '../types/auth.types';

@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const targets = [context.getHandler(), context.getClass()];
    if (
      this.reflector.getAllAndOverride<boolean>(PUBLIC_ROUTE_KEY, targets)
    ) {
      return true;
    }

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    if (!request.auth) {
      throw new UnauthorizedException();
    }

    if (
      this.reflector.getAllAndOverride<boolean>(
        AUTHENTICATED_ONLY_KEY,
        targets,
      )
    ) {
      return true;
    }

    const required = this.reflector.getAllAndOverride<string[]>(
      REQUIRED_PERMISSIONS_KEY,
      targets,
    );
    if (!required || required.length === 0) {
      throw new ForbiddenException('An explicit permission is required');
    }

    return required.every((permission) =>
      request.auth?.admin.permissions.includes(permission),
    );
  }
}

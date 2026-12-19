import { ForbiddenException } from '@nestjs/common';
import type { Reflector } from '@nestjs/core';

import {
  AUTHENTICATED_ONLY_KEY,
  PUBLIC_ROUTE_KEY,
  REQUIRED_PERMISSIONS_KEY,
} from '../constants/auth.constants';
import { PermissionGuard } from './permission.guard';

describe('PermissionGuard', () => {
  function createContext(auth?: { admin: { permissions: string[] } }) {
    return {
      getHandler: () => 'handler',
      getClass: () => 'controller',
      switchToHttp: () => ({ getRequest: () => ({ auth }) }),
    } as never;
  }

  function createGuard(metadata: Map<string, unknown>) {
    const reflector = {
      getAllAndOverride: jest.fn((key: string) => metadata.get(key)),
    } as unknown as Reflector;
    return new PermissionGuard(reflector);
  }

  it('allows only explicitly public or authenticated-only routes without a permission', () => {
    const publicGuard = createGuard(new Map([[PUBLIC_ROUTE_KEY, true]]));
    const authenticatedGuard = createGuard(
      new Map([[AUTHENTICATED_ONLY_KEY, true]]),
    );

    expect(publicGuard.canActivate(createContext())).toBe(true);
    expect(
      authenticatedGuard.canActivate(
        createContext({ admin: { permissions: [] } }),
      ),
    ).toBe(true);
  });

  it('denies protected routes without explicit required permission metadata', () => {
    const guard = createGuard(new Map());

    expect(() =>
      guard.canActivate(createContext({ admin: { permissions: [] } })),
    ).toThrow(ForbiddenException);
  });

  it('requires every declared permission', () => {
    const guard = createGuard(
      new Map([[REQUIRED_PERMISSIONS_KEY, ['services.read', 'blogs.read']]]),
    );

    expect(
      guard.canActivate(
        createContext({ admin: { permissions: ['services.read'] } }),
      ),
    ).toBe(false);
    expect(
      guard.canActivate(
        createContext({
          admin: { permissions: ['services.read', 'blogs.read'] },
        }),
      ),
    ).toBe(true);
  });
});

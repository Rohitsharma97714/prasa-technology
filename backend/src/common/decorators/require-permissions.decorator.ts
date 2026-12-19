import { SetMetadata } from '@nestjs/common';

import { REQUIRED_PERMISSIONS_KEY } from '../constants/auth.constants';

export const RequirePermissions = (
  ...permissions: string[]
): MethodDecorator => SetMetadata(REQUIRED_PERMISSIONS_KEY, permissions);

import { SetMetadata } from '@nestjs/common';

import { AUTHENTICATED_ONLY_KEY } from '../constants/auth.constants';

export const AuthenticatedOnly = (): MethodDecorator =>
  SetMetadata(AUTHENTICATED_ONLY_KEY, true);

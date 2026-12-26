import {
  Body,
  Controller,
  Get,
  Header,
  HttpCode,
  HttpStatus,
  Patch,
  Post,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiCookieAuth,
  ApiForbiddenResponse,
  ApiHeader,
  ApiOkResponse,
  ApiNoContentResponse,
  SchemaObject,
  ApiServiceUnavailableResponse,
  ApiTags,
  ApiTooManyRequestsResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { Request, Response } from 'express';

import { AuthenticatedOnly } from '../../common/decorators/authenticated-only.decorator';
import { CurrentAdmin } from '../../common/decorators/current-admin.decorator';
import { Public } from '../../common/decorators/public.decorator';
import type {
  AdminIdentity,
  AuthenticatedRequest,
} from '../../common/types/auth.types';
import { AUTH_LIMITS } from '../../common/constants/auth.constants';
import { ChangePasswordDto } from './dto/change-password.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { LoginDto } from './dto/login.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { AuthService } from './services/auth.service';
import { CsrfService } from '../../common/services/csrf.service';
import { SessionService } from './services/session.service';
import { PRE_AUTH_CSRF_COOKIE_NAME } from '../../common/constants/auth.constants';

const profileSchema: SchemaObject = {
  type: 'object',
  properties: {
    success: { type: 'boolean', example: true },
    message: { type: 'string', example: 'Login successful' },
    data: {
      type: 'object',
      properties: {
        id: { type: 'string', format: 'uuid' },
        fullName: { type: 'string' },
        email: { type: 'string', format: 'email' },
        role: { type: 'string', enum: ['SUPER_ADMIN', 'ADMIN', 'EDITOR'] },
        permissions: { type: 'array', items: { type: 'string' } },
      },
    },
  },
};

const errorSchema = (code: string): SchemaObject => ({
  type: 'object',
  required: ['success', 'error', 'requestId'],
  properties: {
    success: { type: 'boolean', example: false },
    error: {
      type: 'object',
      required: ['code', 'message'],
      properties: {
        code: { type: 'string', example: code },
        message: { type: 'string' },
        details: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              field: { type: 'string' },
              message: { type: 'string' },
            },
          },
        },
      },
    },
    requestId: { type: 'string', format: 'uuid' },
  },
});

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly csrf: CsrfService,
    private readonly sessions: SessionService,
  ) {}

  @Get('csrf-token')
  @Public()
  @Header('Cache-Control', 'no-store')
  @ApiOkResponse({
    description:
      'Returns a CSRF token bound to the current session or a short-lived pre-authentication cookie.',
    schema: {
      example: {
        success: true,
        message: 'Request successful',
        data: { token: '<opaque-csrf-token>' },
      },
    },
  })
  async csrfToken(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ token: string }> {
    response.setHeader('Cache-Control', 'no-store');
    const cookieName = this.sessions.getCookieName();
    const sessionToken = request.cookies?.[cookieName];
    if (typeof sessionToken === 'string') {
      const session = await this.sessions.resolve(sessionToken);
      if (session) {
        return {
          token: this.csrf.tokenForSessionHash(session.session.tokenHash),
        };
      }
    }

    return {
      token: this.csrf.issuePreAuthToken(
        response,
        request.cookies?.[PRE_AUTH_CSRF_COOKIE_NAME],
      ),
    };
  }

  @Post('login')
  @Public()
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  @Throttle({
    default: {
      limit: AUTH_LIMITS.login.limit,
      ttl: AUTH_LIMITS.login.ttl,
    },
  })
  @ApiHeader({ name: 'X-CSRF-Token', required: true })
  @ApiHeader({ name: 'Origin', required: true })
  @ApiOkResponse({
    description: 'Administrator authenticated.',
    schema: {
      ...profileSchema,
      properties: {
        ...profileSchema.properties,
        message: { type: 'string', example: 'Login successful' },
      },
    },
  })
  @ApiBadRequestResponse({
    description: 'Invalid request body.',
    schema: errorSchema('VALIDATION_ERROR'),
  })
  @ApiUnauthorizedResponse({
    description: 'Invalid email or password.',
    schema: errorSchema('INVALID_CREDENTIALS'),
  })
  @ApiForbiddenResponse({
    description: 'Invalid origin or CSRF token.',
    schema: errorSchema('CSRF_VALIDATION_FAILED'),
  })
  @ApiTooManyRequestsResponse({
    description: 'Login rate limit exceeded.',
    schema: errorSchema('RATE_LIMIT_EXCEEDED'),
  })
  async login(
    @Body() dto: LoginDto,
    @Req() request: AuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.auth.login(
      dto.email,
      dto.password,
      request.requestId,
    );
    this.sessions.setCookie(response, result.token, result.expiresAt);
    this.csrf.clearPreAuthCookie(response);

    return {
      success: true,
      message: 'Login successful',
      data: result.profile,
    };
  }

  @Post('logout')
  @AuthenticatedOnly()
  @HttpCode(HttpStatus.NO_CONTENT)
  @Header('Cache-Control', 'no-store')
  @ApiCookieAuth('session-cookie')
  @ApiNoContentResponse({ description: 'Session revoked and cookie cleared.' })
  @ApiHeader({ name: 'X-CSRF-Token', required: true })
  @ApiHeader({ name: 'Origin', required: true })
  @ApiForbiddenResponse({
    description: 'Invalid origin or CSRF token.',
    schema: errorSchema('CSRF_VALIDATION_FAILED'),
  })
  @ApiUnauthorizedResponse({
    description: 'Session is missing or expired.',
    schema: errorSchema('AUTHENTICATION_REQUIRED'),
  })
  async logout(
    @Req() request: AuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<void> {
    await this.auth.logout(this.requireAuth(request), request.requestId);
    this.sessions.clearCookie(response);
  }

  @Get('profile')
  @AuthenticatedOnly()
  @Header('Cache-Control', 'no-store')
  @ApiCookieAuth('session-cookie')
  @ApiOkResponse({
    description: 'Current administrator profile.',
    schema: {
      ...profileSchema,
      properties: {
        ...profileSchema.properties,
        message: { type: 'string', example: 'Request successful' },
      },
    },
  })
  @ApiUnauthorizedResponse({
    description: 'Session is missing or expired.',
    schema: errorSchema('AUTHENTICATION_REQUIRED'),
  })
  profile(@CurrentAdmin() admin: AdminIdentity): AdminIdentity {
    return admin;
  }

  @Patch('profile')
  @AuthenticatedOnly()
  @Header('Cache-Control', 'no-store')
  @ApiCookieAuth('session-cookie')
  @ApiHeader({ name: 'X-CSRF-Token', required: true })
  @ApiOkResponse({
    description: 'Permitted profile fields updated.',
    schema: {
      ...profileSchema,
      properties: {
        ...profileSchema.properties,
        message: { type: 'string', example: 'Profile updated' },
      },
    },
  })
  @ApiBadRequestResponse({
    description: 'Invalid request body.',
    schema: errorSchema('VALIDATION_ERROR'),
  })
  @ApiForbiddenResponse({
    description: 'Invalid origin or CSRF token.',
    schema: errorSchema('CSRF_VALIDATION_FAILED'),
  })
  @ApiUnauthorizedResponse({
    description: 'Session is missing or expired.',
    schema: errorSchema('AUTHENTICATION_REQUIRED'),
  })
  async updateProfile(
    @Body() dto: UpdateProfileDto,
    @Req() request: AuthenticatedRequest,
  ) {
    const profile = await this.auth.updateProfile(
      this.requireAuth(request),
      dto.fullName,
      request.requestId,
    );

    return {
      success: true,
      message: 'Profile updated',
      data: profile,
    };
  }

  @Post('change-password')
  @AuthenticatedOnly()
  @HttpCode(HttpStatus.NO_CONTENT)
  @Header('Cache-Control', 'no-store')
  @ApiCookieAuth('session-cookie')
  @ApiNoContentResponse({
    description: 'Password changed, all sessions revoked, and cookie cleared.',
  })
  @ApiHeader({ name: 'X-CSRF-Token', required: true })
  @ApiBadRequestResponse({
    description: 'New password does not meet policy.',
    schema: errorSchema('VALIDATION_ERROR'),
  })
  @ApiForbiddenResponse({
    description: 'Invalid origin or CSRF token.',
    schema: errorSchema('CSRF_VALIDATION_FAILED'),
  })
  @ApiUnauthorizedResponse({
    description: 'Current password is incorrect.',
    schema: errorSchema('INVALID_CREDENTIALS'),
  })
  async changePassword(
    @Body() dto: ChangePasswordDto,
    @Req() request: AuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<void> {
    await this.auth.changePassword(
      this.requireAuth(request),
      dto.currentPassword,
      dto.newPassword,
      request.requestId,
    );
    this.sessions.clearCookie(response);
  }

  @Post('forgot-password')
  @Public()
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  @Throttle({
    default: {
      limit: AUTH_LIMITS.forgotPassword.limit,
      ttl: AUTH_LIMITS.forgotPassword.ttl,
    },
  })
  @ApiServiceUnavailableResponse({
    description: 'Password-reset delivery is disabled until a secure provider exists.',
    schema: errorSchema('PASSWORD_RESET_UNAVAILABLE'),
  })
  @ApiHeader({ name: 'X-CSRF-Token', required: true })
  @ApiForbiddenResponse({
    description: 'Invalid origin or CSRF token.',
    schema: errorSchema('CSRF_VALIDATION_FAILED'),
  })
  @ApiBadRequestResponse({
    description: 'Invalid request body.',
    schema: errorSchema('VALIDATION_ERROR'),
  })
  @ApiTooManyRequestsResponse({
    description: 'Password-reset request rate limit exceeded.',
    schema: errorSchema('RATE_LIMIT_EXCEEDED'),
  })
  async forgotPassword(
    @Body() dto: ForgotPasswordDto,
    @Req() request: AuthenticatedRequest,
  ) {
    await this.auth.forgotPassword(dto.email, request.requestId);
    return {
      success: true,
      message:
        'If the account is eligible, password-reset instructions have been sent',
    };
  }

  @Post('reset-password')
  @Public()
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  @Throttle({
    default: {
      limit: AUTH_LIMITS.resetPassword.limit,
      ttl: AUTH_LIMITS.resetPassword.ttl,
    },
  })
  @ApiServiceUnavailableResponse({
    description: 'Password reset is disabled until secure delivery is available.',
    schema: errorSchema('PASSWORD_RESET_UNAVAILABLE'),
  })
  @ApiHeader({ name: 'X-CSRF-Token', required: true })
  @ApiForbiddenResponse({
    description: 'Invalid origin or CSRF token.',
    schema: errorSchema('CSRF_VALIDATION_FAILED'),
  })
  @ApiBadRequestResponse({
    description: 'Invalid request body.',
    schema: errorSchema('VALIDATION_ERROR'),
  })
  @ApiTooManyRequestsResponse({
    description: 'Password-reset rate limit exceeded.',
    schema: errorSchema('RATE_LIMIT_EXCEEDED'),
  })
  async resetPassword(
    @Body() dto: ResetPasswordDto,
    @Req() request: AuthenticatedRequest,
  ) {
    await this.auth.resetPassword(
      dto.token,
      dto.newPassword,
      request.requestId,
    );
    return {
      success: true,
      message: 'Password reset successfully',
    };
  }

  private requireAuth(request: AuthenticatedRequest) {
    if (!request.auth) {
      throw new UnauthorizedException();
    }

    return request.auth;
  }
}

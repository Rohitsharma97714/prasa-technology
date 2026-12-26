import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';

import type { RequestWithId } from '../middleware/request-id.middleware';

interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Array<{ field: string; message: string }>;
  };
  requestId: string;
}

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(ApiExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const request = http.getRequest<Request>() as RequestWithId;
    const response = http.getResponse<Response>();
    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;
    if (status === HttpStatus.SERVICE_UNAVAILABLE) {
      this.logger.warn(
        `Service unavailable for request ${request.requestId ?? 'unknown'}`,
      );
    } else if (status >= HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.error(
        `Unhandled exception for request ${request.requestId ?? 'unknown'}`,
        exception instanceof Error ? exception.name : 'Unknown exception',
      );
    }
    const exceptionResponse =
      exception instanceof HttpException ? exception.getResponse() : undefined;
    const validationMessages = this.getValidationMessages(exceptionResponse);
    const body: ApiError = {
      success: false,
      error: {
        code: this.getErrorCode(status, exceptionResponse),
        message: this.getPublicMessage(status, exceptionResponse),
        ...(validationMessages.length > 0
          ? {
              details: validationMessages.map((message) => ({
                field: 'request',
                message,
              })),
            }
          : {}),
      },
      requestId: request.requestId,
    };

    response.setHeader('Cache-Control', 'no-store');
    response.status(status).json(body);
  }

  private getErrorCode(status: number, body: unknown): string {
    if (
      typeof body === 'object' &&
      body !== null &&
      'code' in body &&
      typeof body.code === 'string' &&
      /^[A-Z][A-Z0-9_]{2,63}$/.test(body.code)
    ) {
      return body.code;
    }

    const codes: Record<number, string> = {
      [HttpStatus.BAD_REQUEST]: 'VALIDATION_ERROR',
      [HttpStatus.UNAUTHORIZED]: 'AUTHENTICATION_REQUIRED',
      [HttpStatus.FORBIDDEN]: 'PERMISSION_DENIED',
      [HttpStatus.NOT_FOUND]: 'RESOURCE_NOT_FOUND',
      [HttpStatus.CONFLICT]: 'DUPLICATE_RESOURCE',
      [HttpStatus.PAYLOAD_TOO_LARGE]: 'REQUEST_TOO_LARGE',
      [HttpStatus.UNSUPPORTED_MEDIA_TYPE]: 'UNSUPPORTED_MEDIA_TYPE',
      [HttpStatus.TOO_MANY_REQUESTS]: 'RATE_LIMIT_EXCEEDED',
      [HttpStatus.SERVICE_UNAVAILABLE]: 'SERVICE_UNAVAILABLE',
    };

    return codes[status] ?? 'INTERNAL_SERVER_ERROR';
  }

  private getPublicMessage(status: number, body: unknown): string {
    if (status === HttpStatus.INTERNAL_SERVER_ERROR) {
      return 'An unexpected error occurred';
    }

    if (status === HttpStatus.SERVICE_UNAVAILABLE) {
      return 'Service unavailable';
    }

    if (
      status === HttpStatus.BAD_REQUEST &&
      typeof body === 'object' &&
      body !== null &&
      'message' in body &&
      Array.isArray(body.message)
    ) {
      return 'Request validation failed';
    }

    if (
      typeof body === 'object' &&
      body !== null &&
      'message' in body &&
      typeof body.message === 'string'
    ) {
      return body.message;
    }

    return 'Request failed';
  }

  private getValidationMessages(body: unknown): string[] {
    if (
      typeof body !== 'object' ||
      body === null ||
      !('message' in body) ||
      !Array.isArray(body.message)
    ) {
      return [];
    }

    return body.message.filter(
      (message: unknown): message is string => typeof message === 'string',
    );
  }
}

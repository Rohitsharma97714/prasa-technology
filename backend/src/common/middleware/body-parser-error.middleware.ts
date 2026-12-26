import { randomUUID } from 'node:crypto';
import type { ErrorRequestHandler } from 'express';

import type { RequestWithId } from './request-id.middleware';

export const bodyParserErrorMiddleware: ErrorRequestHandler = (
  error: unknown,
  request,
  response,
  next,
): void => {
  const status =
    typeof error === 'object' &&
    error !== null &&
    'status' in error &&
    typeof error.status === 'number'
      ? error.status
      : undefined;

  if (status !== 400 && status !== 413) {
    next(error);
    return;
  }

  const requestId = (request as RequestWithId).requestId ?? randomUUID();
  response.setHeader('X-Request-Id', requestId);
  response.setHeader('Cache-Control', 'no-store');
  response.status(status).json({
    success: false,
    error: {
      code: status === 413 ? 'REQUEST_TOO_LARGE' : 'VALIDATION_ERROR',
      message:
        status === 413
          ? 'Request body is too large'
          : 'Request body is invalid',
    },
    requestId,
  });
};

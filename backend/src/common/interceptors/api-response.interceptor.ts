import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import type { Response } from 'express';
import { map, Observable } from 'rxjs';

interface PaginatedResult {
  data: unknown[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

@Injectable()
export class ApiResponseInterceptor implements NestInterceptor {
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<unknown> {
    const response = context.switchToHttp().getResponse<Response>();

    return next.handle().pipe(
      map((result: unknown) => {
        if (response.statusCode === 204) {
          return undefined;
        }

        if (this.isSuccessEnvelope(result)) {
          return this.serializeBigInts(result);
        }

        if (this.isPaginatedResult(result)) {
          return this.serializeBigInts({
            success: true,
            data: result.data,
            meta: result.meta,
          });
        }

        return {
          success: true,
          message: 'Request successful',
          data: this.serializeBigInts(result ?? {}),
        };
      }),
    );
  }

  private serializeBigInts(value: unknown): unknown {
    if (typeof value === 'bigint') {
      return value.toString();
    }

    if (Array.isArray(value)) {
      return value.map((item) => this.serializeBigInts(item));
    }

    if (
      typeof value === 'object' &&
      value !== null &&
      (Object.getPrototypeOf(value) === Object.prototype ||
        Object.getPrototypeOf(value) === null)
    ) {
      return Object.fromEntries(
        Object.entries(value).map(([key, item]) => [
          key,
          this.serializeBigInts(item),
        ]),
      );
    }

    return value;
  }

  private isSuccessEnvelope(
    result: unknown,
  ): result is { success: true; data: unknown } {
    return (
      typeof result === 'object' &&
      result !== null &&
      'success' in result &&
      result.success === true &&
      'data' in result
    );
  }

  private isPaginatedResult(result: unknown): result is PaginatedResult {
    if (
      typeof result !== 'object' ||
      result === null ||
      !('data' in result) ||
      !Array.isArray(result.data) ||
      !('meta' in result) ||
      typeof result.meta !== 'object' ||
      result.meta === null
    ) {
      return false;
    }

    const meta = result.meta;
    return (
      'page' in meta &&
      'limit' in meta &&
      'total' in meta &&
      'totalPages' in meta
    );
  }
}

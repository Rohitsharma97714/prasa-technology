import {
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import type {
  CallHandler,
  ExecutionContext,
  NestInterceptor,
} from '@nestjs/common';
import { finalize } from 'rxjs';
import type { Observable } from 'rxjs';

export const MAX_CONCURRENT_MEDIA_UPLOADS = 2;

@Injectable()
export class MediaUploadAdmissionInterceptor implements NestInterceptor {
  private activeUploads = 0;

  intercept(
    _context: ExecutionContext,
    next: CallHandler,
  ): Observable<unknown> {
    if (this.activeUploads >= MAX_CONCURRENT_MEDIA_UPLOADS) {
      throw new HttpException(
        'Media upload capacity is temporarily full',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    this.activeUploads += 1;
    return next.handle().pipe(
      finalize(() => {
        this.activeUploads -= 1;
      }),
    );
  }
}

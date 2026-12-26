import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { AuditLogsModule } from '../audit-logs/audit-logs.module';
import { LocalMediaStorage } from './storage/local-media-storage';
import { S3MediaStorage } from './storage/s3-media-storage';
import { MEDIA_STORAGE } from './storage/media-storage';
import { AdminMediaController, PublicMediaController } from './media.controller';
import { MediaService } from './media.service';
import { MediaUploadAdmissionInterceptor } from './media-upload-admission.interceptor';

@Module({
  imports: [AuditLogsModule],
  controllers: [PublicMediaController, AdminMediaController],
  providers: [
    {
      provide: MEDIA_STORAGE,
      useFactory: (config: ConfigService) => {
        if (config.get<string>('STORAGE_PROVIDER') === 's3') {
          return new S3MediaStorage(config);
        }
        if (config.get<string>('STORAGE_PROVIDER') !== 'local' ||
            config.get<string>('NODE_ENV') === 'production') {
          throw new Error('Production requires configured private object storage.');
        }
        return new LocalMediaStorage(config);
      },
      inject: [ConfigService],
    },
    MediaUploadAdmissionInterceptor,
    MediaService,
  ],
  exports: [MediaService, MEDIA_STORAGE],
})
export class MediaModule {}

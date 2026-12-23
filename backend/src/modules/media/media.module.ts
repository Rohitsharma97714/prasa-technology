import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { AuditLogsModule } from '../audit-logs/audit-logs.module';
import { LocalMediaStorage } from './storage/local-media-storage';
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
        if (config.get<string>('STORAGE_PROVIDER') !== 'local') {
          throw new Error('Configured media storage provider is not implemented.');
        }
        if (config.get<string>('NODE_ENV') === 'production') {
          throw new Error('Production media storage requires an approved object-storage adapter.');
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

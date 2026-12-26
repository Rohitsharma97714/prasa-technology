import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';

import { ApiExceptionFilter } from './common/filters/api-exception.filter';
import { ApiResponseInterceptor } from './common/interceptors/api-response.interceptor';
import { CsrfGuard } from './common/guards/csrf.guard';
import { PermissionGuard } from './common/guards/permission.guard';
import { SessionAuthGuard } from './common/guards/session-auth.guard';
import { environmentSchema } from './config/environment.schema';
import { AdministrationModule } from './modules/administration/administration.module';
import { AuthModule } from './modules/auth/auth.module';
import { HealthModule } from './modules/health/health.module';
import { BlogsModule } from './modules/blogs/blogs.module';
import { EnquiriesModule } from './modules/enquiries/enquiries.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { MediaModule } from './modules/media/media.module';
import { TestimonialsModule } from './modules/testimonials/testimonials.module';
import { SettingsModule } from './modules/settings/settings.module';
import { RedirectsModule } from './modules/redirects/redirects.module';
import { ProjectsModule } from './modules/projects/projects.module';
import { ServicesModule } from './modules/services/services.module';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['../.env', '.env'],
      validationSchema: environmentSchema,
      validationOptions: {
        abortEarly: false,
        allowUnknown: true,
      },
    }),
    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        throttlers: [
          {
            ttl: 60_000,
            limit:
              config.get('NODE_ENV') === 'production' ? 120 : 1_000,
          },
        ],
      }),
    }),
    PrismaModule,
    AuthModule,
    AdministrationModule,
    HealthModule,
    ServicesModule,
    ProjectsModule,
    BlogsModule,
    NotificationsModule,
    EnquiriesModule,
    MediaModule,
    TestimonialsModule,
    SettingsModule,
    RedirectsModule,
  ],
  providers: [
    {
      provide: APP_FILTER,
      useClass: ApiExceptionFilter,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: ApiResponseInterceptor,
    },
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    {
      provide: APP_GUARD,
      useClass: SessionAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: CsrfGuard,
    },
    {
      provide: APP_GUARD,
      useClass: PermissionGuard,
    },
  ],
})
export class AppModule {}

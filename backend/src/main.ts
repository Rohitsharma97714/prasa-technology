import 'reflect-metadata';

import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import express from 'express';
import helmet from 'helmet';

import { AppModule } from './app.module';
import { bodyParserErrorMiddleware } from './common/middleware/body-parser-error.middleware';
import { requestIdMiddleware } from './common/middleware/request-id.middleware';
import { StructuredLogger } from './common/logger/structured-logger';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, {
    bodyParser: false,
    bufferLogs: true,
  });
  app.useLogger(new StructuredLogger());

  const config = app.get(ConfigService);
  const frontendUrl = config.getOrThrow<string>('FRONTEND_URL');
  const environment = config.getOrThrow<string>('NODE_ENV');

  app.setGlobalPrefix('api/v1');
  app.enableShutdownHooks();
  app.use(requestIdMiddleware);
  app.use(helmet({ strictTransportSecurity: false }));
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));
  app.use(bodyParserErrorMiddleware);
  app.use(cookieParser());
  app.enableCors({
    origin: frontendUrl,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'X-Request-Id', 'X-CSRF-Token'],
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  if (environment !== 'production') {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('PRASA Technology API')
      .setDescription(
        'Versioned REST API for the PRASA Technology website and CMS foundation.',
      )
      .setVersion('1.0.0')
      .addTag('health', 'Application and database health checks')
      .addTag('auth', 'Administrator authentication and session management')
      .addSecurity('session-cookie', {
        type: 'apiKey',
        in: 'cookie',
        name: config.getOrThrow<string>('SESSION_COOKIE_NAME'),
      })
      .build();
    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('api/docs', app, document, {
      jsonDocumentUrl: 'api/docs-json',
    });
  }

  await app.listen(config.getOrThrow<number>('PORT'), '0.0.0.0');
}

void bootstrap();

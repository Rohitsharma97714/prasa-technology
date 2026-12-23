import { pipeline } from 'node:stream/promises';

import {
  ArgumentsHost,
  Body,
  Catch,
  Controller,
  Delete,
  ExceptionFilter,
  Get,
  Header,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Req,
  Res,
  UploadedFile,
  UseFilters,
  UseInterceptors,
} from '@nestjs/common';
import type { Response } from 'express';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBody, ApiConsumes, ApiCookieAuth, ApiCreatedResponse, ApiNotFoundResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { MulterError } from 'multer';

import { CurrentAdmin } from '../../common/decorators/current-admin.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import type { AdminIdentity, AuthenticatedRequest } from '../../common/types/auth.types';
import type { RequestWithId } from '../../common/middleware/request-id.middleware';
import {
  MediaQueryDto,
  PublicMediaQueryDto,
  UpdateMediaDto,
} from './dto/media-query.dto';
import { MediaService } from './media.service';
import { MediaUploadAdmissionInterceptor } from './media-upload-admission.interceptor';

const uploadInterceptor = FileInterceptor('file', {
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
    fields: 3,
    fieldSize: 1024,
    parts: 4,
  },
});

@Catch(MulterError)
class MediaUploadExceptionFilter implements ExceptionFilter {
  catch(error: MulterError, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const request = http.getRequest<RequestWithId>();
    const response = http.getResponse<Response>();
    const tooLarge = error.code === 'LIMIT_FILE_SIZE';
    const status = tooLarge ? HttpStatus.PAYLOAD_TOO_LARGE : HttpStatus.BAD_REQUEST;
    response.setHeader('Cache-Control', 'no-store');
    response.status(status).json({
      success: false,
      error: {
        code: tooLarge ? 'REQUEST_TOO_LARGE' : 'VALIDATION_ERROR',
        message: tooLarge ? 'Uploaded image exceeds the size limit' : 'Multipart upload is invalid',
      },
      requestId: request.requestId,
    });
  }
}

@ApiTags('media')
@Controller('media')
export class PublicMediaController {
  constructor(private readonly media: MediaService) {}

  @Get()
  @Public()
  @Header('Cache-Control', 'no-store')
  @ApiOkResponse({ description: 'Public image metadata only.' })
  list(@Query() query: PublicMediaQueryDto) {
    return this.media.listPublic(query);
  }

  @Get(':id')
  @Public()
  @Header('Cache-Control', 'no-store')
  @ApiNotFoundResponse({ description: 'Media is unavailable.' })
  get(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.media.getPublic(id);
  }

  @Get(':id/content')
  @Public()
  @ApiNotFoundResponse({ description: 'Media is unavailable.' })
  async content(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Res() response: Response,
  ): Promise<void> {
    const file = await this.media.openPublicContent(id);
    response.setHeader('Content-Type', file.mimeType);
    response.setHeader('Content-Length', file.sizeBytes);
    response.setHeader('Content-Disposition', `inline; filename="${file.id}"`);
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('Cache-Control', 'no-store');
    await pipeline(file.stream, response);
  }
}

@ApiTags('admin-media')
@ApiCookieAuth('session-cookie')
@Controller('admin/media')
export class AdminMediaController {
  constructor(private readonly media: MediaService) {}

  @Get()
  @Header('Cache-Control', 'no-store')
  @RequirePermissions('media.update')
  @ApiOkResponse({ description: 'Paginated administrative media metadata.' })
  list(@Query() query: MediaQueryDto) {
    return this.media.listAdmin(query);
  }

  @Get(':id')
  @Header('Cache-Control', 'no-store')
  @RequirePermissions('media.update')
  @ApiNotFoundResponse({ description: 'Media not found.' })
  get(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.media.getAdmin(id);
  }

  @Get(':id/content')
  @RequirePermissions('media.update')
  @ApiNotFoundResponse({ description: 'Media not found.' })
  async content(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Res() response: Response,
  ): Promise<void> {
    const file = await this.media.openAdminContent(id);
    response.setHeader('Content-Type', file.mimeType);
    response.setHeader('Content-Length', file.sizeBytes);
    response.setHeader('Content-Disposition', `inline; filename="${file.id}"`);
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('Cache-Control', 'no-store');
    await pipeline(file.stream, response);
  }

  @Post('upload')
  @Header('Cache-Control', 'no-store')
  @RequirePermissions('media.upload')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @UseFilters(MediaUploadExceptionFilter)
  @UseInterceptors(MediaUploadAdmissionInterceptor, uploadInterceptor)
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: {
        file: { type: 'string', format: 'binary' },
        altText: { type: 'string', maxLength: 250 },
        caption: { type: 'string', maxLength: 250 },
        visibility: { type: 'string', enum: ['PUBLIC', 'PRIVATE'] },
      },
    },
  })
  @ApiCreatedResponse({ description: 'Image validated, re-encoded and stored.' })
  upload(
    @UploadedFile() file: Express.Multer.File,
    @Body() metadata: UpdateMediaDto,
    @CurrentAdmin() actor: AdminIdentity,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.media.upload(file, metadata, actor, request.requestId);
  }

  @Patch(':id')
  @Header('Cache-Control', 'no-store')
  @RequirePermissions('media.update')
  update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateMediaDto,
    @CurrentAdmin() actor: AdminIdentity,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.media.update(id, dto, actor, request.requestId);
  }

  @Delete(':id')
  @Header('Cache-Control', 'no-store')
  @RequirePermissions('media.delete')
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentAdmin() actor: AdminIdentity,
    @Req() request: AuthenticatedRequest,
  ): Promise<void> {
    return this.media.delete(id, actor, request.requestId);
  }
}

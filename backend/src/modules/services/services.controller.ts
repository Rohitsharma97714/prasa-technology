import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import {
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';

import { CurrentAdmin } from '../../common/decorators/current-admin.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import type { AdminIdentity, AuthenticatedRequest } from '../../common/types/auth.types';
import {
  AdminContentListQueryDto,
  ContentListQueryDto,
} from '../content/dto/content-query.dto';
import { ServiceInputDto, UpdateServiceDto } from './dto/service-input.dto';
import { ServicesService } from './services.service';

@ApiTags('services')
@Controller('services')
export class PublicServicesController {
  constructor(private readonly services: ServicesService) {}

  @Get()
  @Public()
  @ApiOkResponse({ description: 'Published services with pagination metadata.' })
  list(@Query() query: ContentListQueryDto) {
    return this.services.listPublic(query);
  }

  @Get(':slug')
  @Public()
  @ApiOkResponse({ description: 'Published service details.' })
  @ApiNotFoundResponse({ description: 'Service is not available.' })
  get(@Param('slug') slug: string) {
    return this.services.getPublicBySlug(slug);
  }
}

@ApiTags('admin-services')
@ApiCookieAuth('session-cookie')
@Controller('admin/services')
export class AdminServicesController {
  constructor(private readonly services: ServicesService) {}

  @Get()
  @RequirePermissions('services.read')
  @ApiOkResponse({ description: 'Administrative service listing.' })
  list(@Query() query: AdminContentListQueryDto) {
    return this.services.listAdmin(query);
  }

  @Get(':id')
  @RequirePermissions('services.read')
  @ApiOkResponse({ description: 'Administrative service details.' })
  @ApiNotFoundResponse({ description: 'Service not found.' })
  get(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.services.getAdminById(id);
  }

  @Post()
  @RequirePermissions('services.create')
  @ApiCreatedResponse({ description: 'Service draft created.' })
  create(
    @Body() dto: ServiceInputDto,
    @CurrentAdmin() actor: AdminIdentity,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.services.create(dto, actor, request.requestId);
  }

  @Patch(':id')
  @RequirePermissions('services.update')
  @ApiOkResponse({ description: 'Service updated.' })
  update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateServiceDto,
    @CurrentAdmin() actor: AdminIdentity,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.services.update(id, dto, actor, request.requestId);
  }

  @Delete(':id')
  @RequirePermissions('services.delete')
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentAdmin() actor: AdminIdentity,
    @Req() request: AuthenticatedRequest,
  ): Promise<void> {
    return this.services.delete(id, actor, request.requestId);
  }

  @Post(':id/publish')
  @RequirePermissions('services.publish')
  @ApiOkResponse({ description: 'Draft service published.' })
  publish(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentAdmin() actor: AdminIdentity,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.services.publish(id, actor, request.requestId);
  }

  @Post(':id/unpublish')
  @RequirePermissions('services.publish')
  @ApiOkResponse({ description: 'Published service returned to draft.' })
  unpublish(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentAdmin() actor: AdminIdentity,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.services.unpublish(id, actor, request.requestId);
  }
}

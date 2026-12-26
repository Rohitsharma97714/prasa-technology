import {
  Body,
  Controller,
  Delete,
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
import type {
  AdminIdentity,
  AuthenticatedRequest,
} from '../../common/types/auth.types';
import {
  CreateRedirectDto,
  RedirectListQueryDto,
  ResolveRedirectQueryDto,
  UpdateRedirectDto,
} from './dto/redirect.dto';
import { RedirectsService } from './redirects.service';

@ApiTags('redirects')
@Controller('redirects')
export class PublicRedirectsController {
  constructor(private readonly redirects: RedirectsService) {}

  @Get('resolve')
  @Public()
  @Header('Cache-Control', 'no-store')
  @ApiOkResponse({ description: 'Resolved internal redirect destination.' })
  @ApiNotFoundResponse({ description: 'No active redirect matches this path.' })
  resolve(@Query() query: ResolveRedirectQueryDto) {
    return this.redirects.resolve(query.path);
  }
}

@ApiTags('admin-redirects')
@ApiCookieAuth('session-cookie')
@Controller('admin/redirects')
export class AdminRedirectsController {
  constructor(private readonly redirects: RedirectsService) {}

  @Get()
  @Header('Cache-Control', 'no-store')
  @RequirePermissions('redirects.manage')
  @ApiOkResponse({ description: 'Administrative redirect listing.' })
  list(@Query() query: RedirectListQueryDto) {
    return this.redirects.list(query);
  }

  @Get(':id')
  @Header('Cache-Control', 'no-store')
  @RequirePermissions('redirects.manage')
  @ApiNotFoundResponse({ description: 'Redirect not found.' })
  get(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.redirects.getById(id);
  }

  @Post()
  @Header('Cache-Control', 'no-store')
  @RequirePermissions('redirects.manage')
  @ApiCreatedResponse({ description: 'Redirect created.' })
  create(
    @Body() dto: CreateRedirectDto,
    @CurrentAdmin() actor: AdminIdentity,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.redirects.create(dto, actor, request.requestId);
  }

  @Patch(':id')
  @Header('Cache-Control', 'no-store')
  @RequirePermissions('redirects.manage')
  @ApiOkResponse({ description: 'Redirect updated.' })
  update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateRedirectDto,
    @CurrentAdmin() actor: AdminIdentity,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.redirects.update(id, dto, actor, request.requestId);
  }

  @Delete(':id')
  @Header('Cache-Control', 'no-store')
  @RequirePermissions('redirects.manage')
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentAdmin() actor: AdminIdentity,
    @Req() request: AuthenticatedRequest,
  ): Promise<void> {
    return this.redirects.delete(id, actor, request.requestId);
  }
}

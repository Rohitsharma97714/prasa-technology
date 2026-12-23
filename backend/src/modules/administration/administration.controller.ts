import {
  Body, Controller, Delete, Get, Header, HttpCode, Param, ParseUUIDPipe,
  Patch, Post, Put, Query, Req,
} from '@nestjs/common';
import { ApiCookieAuth, ApiTags } from '@nestjs/swagger';
import { CurrentAdmin } from '../../common/decorators/current-admin.decorator';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import type { AdminIdentity, AuthenticatedRequest } from '../../common/types/auth.types';
import {
  AuditQueryDto, CreateRoleDto, CreateUserDto, PageQueryDto, PermissionCodesDto,
  UpdateRoleDto, UpdateUserDto, UserQueryDto,
} from './administration.dto';
import { AdministrationService } from './administration.service';
import { ReportingService } from './reporting.service';

@ApiTags('admin-users')
@ApiCookieAuth('session-cookie')
@Controller('admin/users')
export class UsersController {
  constructor(private readonly service: AdministrationService) {}

  @Get()
  @Header('Cache-Control', 'no-store')
  @RequirePermissions('users.manage')
  list(@Query() query: UserQueryDto) {
    return this.service.listUsers(query);
  }

  @Get(':id')
  @Header('Cache-Control', 'no-store')
  @RequirePermissions('users.manage')
  get(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.service.user(id);
  }

  @Post()
  @Header('Cache-Control', 'no-store')
  @RequirePermissions('users.manage')
  create(@Body() dto: CreateUserDto, @Req() request: AuthenticatedRequest) {
    return this.service.createUser(dto, request);
  }

  @Patch(':id')
  @Header('Cache-Control', 'no-store')
  @RequirePermissions('users.manage')
  update(@Param('id', new ParseUUIDPipe()) id: string, @Body() dto: UpdateUserDto, @Req() request: AuthenticatedRequest) {
    return this.service.updateUser(id, dto, request);
  }

  @Post(':id/activate')
  @Header('Cache-Control', 'no-store')
  @RequirePermissions('users.manage')
  @HttpCode(200)
  activate(@Param('id', new ParseUUIDPipe()) id: string, @Req() request: AuthenticatedRequest) {
    return this.service.setActive(id, true, request);
  }

  @Post(':id/deactivate')
  @Header('Cache-Control', 'no-store')
  @RequirePermissions('users.manage')
  @HttpCode(200)
  deactivate(@Param('id', new ParseUUIDPipe()) id: string, @Req() request: AuthenticatedRequest) {
    return this.service.setActive(id, false, request);
  }

  @Get(':id/sessions')
  @Header('Cache-Control', 'no-store')
  @RequirePermissions('users.manage')
  sessions(@Param('id', new ParseUUIDPipe()) id: string, @Query() query: PageQueryDto) {
    return this.service.listSessions(id, query);
  }

  @Post(':id/revoke-sessions')
  @Header('Cache-Control', 'no-store')
  @RequirePermissions('users.manage')
  @HttpCode(200)
  revokeAll(@Param('id', new ParseUUIDPipe()) id: string, @Req() request: AuthenticatedRequest) {
    return this.service.revokeSessions(id, request);
  }

  @Post(':id/sessions/:sessionId/revoke')
  @Header('Cache-Control', 'no-store')
  @RequirePermissions('users.manage')
  @HttpCode(200)
  revokeOne(@Param('id', new ParseUUIDPipe()) id: string, @Param('sessionId', new ParseUUIDPipe()) sessionId: string, @Req() request: AuthenticatedRequest) {
    return this.service.revokeSessions(id, request, sessionId);
  }
}

@ApiTags('admin-roles')
@ApiCookieAuth('session-cookie')
@Controller('admin/roles')
export class RolesController {
  constructor(private readonly service: AdministrationService) {}

  @Get()
  @Header('Cache-Control', 'no-store')
  @RequirePermissions('roles.manage')
  list(@Query() query: PageQueryDto) {
    return this.service.listRoles(query);
  }

  @Get(':id')
  @Header('Cache-Control', 'no-store')
  @RequirePermissions('roles.manage')
  get(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.service.role(id);
  }

  @Post()
  @Header('Cache-Control', 'no-store')
  @RequirePermissions('roles.manage')
  create(@Body() dto: CreateRoleDto, @Req() request: AuthenticatedRequest) {
    return this.service.createRole(dto, request);
  }

  @Patch(':id')
  @Header('Cache-Control', 'no-store')
  @RequirePermissions('roles.manage')
  update(@Param('id', new ParseUUIDPipe()) id: string, @Body() dto: UpdateRoleDto, @Req() request: AuthenticatedRequest) {
    return this.service.updateRole(id, dto, request);
  }

  @Put(':id/permissions')
  @Header('Cache-Control', 'no-store')
  @RequirePermissions('roles.manage')
  replacePermissions(@Param('id', new ParseUUIDPipe()) id: string, @Body() dto: PermissionCodesDto, @Req() request: AuthenticatedRequest) {
    return this.service.replacePermissions(id, dto, request);
  }

  @Delete(':id')
  @Header('Cache-Control', 'no-store')
  @RequirePermissions('roles.manage')
  @HttpCode(204)
  delete(@Param('id', new ParseUUIDPipe()) id: string, @Req() request: AuthenticatedRequest) {
    return this.service.deleteRole(id, request);
  }
}

@ApiTags('admin-permissions')
@ApiCookieAuth('session-cookie')
@Controller('admin/permissions')
export class PermissionsController {
  constructor(private readonly service: AdministrationService) {}

  @Get()
  @Header('Cache-Control', 'no-store')
  @RequirePermissions('roles.manage')
  list() {
    return this.service.permissions();
  }
}

@ApiTags('admin-dashboard')
@ApiCookieAuth('session-cookie')
@Controller('admin/dashboard')
export class DashboardController {
  constructor(private readonly service: ReportingService) {}

  @Get('stats')
  @Header('Cache-Control', 'no-store')
  @RequirePermissions('dashboard.read')
  stats(@CurrentAdmin() actor: AdminIdentity) {
    return this.service.stats(actor);
  }

  @Get('recent-activities')
  @Header('Cache-Control', 'no-store')
  @RequirePermissions('dashboard.read')
  recentActivities(@CurrentAdmin() actor: AdminIdentity) {
    return this.service.recentActivities(actor);
  }
}

@ApiTags('admin-activity-logs')
@ApiCookieAuth('session-cookie')
@Controller('admin/activity-logs')
export class ActivityLogsController {
  constructor(private readonly service: ReportingService) {}

  @Get()
  @Header('Cache-Control', 'no-store')
  @RequirePermissions('audit-logs.read')
  list(@Query() query: AuditQueryDto) {
    return this.service.listAudit(query);
  }

  @Get(':id')
  @Header('Cache-Control', 'no-store')
  @RequirePermissions('audit-logs.read')
  get(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.service.audit(id);
  }
}

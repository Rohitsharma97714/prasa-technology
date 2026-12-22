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
  AdminProjectListQueryDto,
  ContentListQueryDto,
  ProjectListQueryDto,
} from '../content/dto/content-query.dto';
import {
  ProjectInputDto,
  UpdateProjectDto,
} from './dto/project-input.dto';
import {
  ProjectCategoryInputDto,
  UpdateProjectCategoryDto,
} from './dto/project-category.dto';
import { ProjectsService } from './projects.service';

@ApiTags('projects')
@Controller('projects')
export class PublicProjectsController {
  constructor(private readonly projects: ProjectsService) {}

  @Get()
  @Public()
  @ApiOkResponse({ description: 'Published projects with pagination metadata.' })
  list(@Query() query: ProjectListQueryDto) {
    return this.projects.listPublic(query);
  }

  @Get(':slug')
  @Public()
  @ApiOkResponse({ description: 'Published project details.' })
  @ApiNotFoundResponse({ description: 'Project is not available.' })
  get(@Param('slug') slug: string) {
    return this.projects.getPublicBySlug(slug);
  }
}

@ApiTags('admin-projects')
@ApiCookieAuth('session-cookie')
@Controller('admin/projects')
export class AdminProjectsController {
  constructor(private readonly projects: ProjectsService) {}

  @Get()
  @RequirePermissions('projects.read')
  list(@Query() query: AdminProjectListQueryDto) {
    return this.projects.listAdmin(query);
  }

  @Get(':id')
  @RequirePermissions('projects.read')
  @ApiNotFoundResponse({ description: 'Project not found.' })
  get(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.projects.getAdminById(id);
  }

  @Post()
  @RequirePermissions('projects.create')
  @ApiCreatedResponse({ description: 'Project draft created.' })
  create(
    @Body() dto: ProjectInputDto,
    @CurrentAdmin() actor: AdminIdentity,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.projects.create(dto, actor, request.requestId);
  }

  @Patch(':id')
  @RequirePermissions('projects.update')
  update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateProjectDto,
    @CurrentAdmin() actor: AdminIdentity,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.projects.update(id, dto, actor, request.requestId);
  }

  @Delete(':id')
  @RequirePermissions('projects.delete')
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentAdmin() actor: AdminIdentity,
    @Req() request: AuthenticatedRequest,
  ): Promise<void> {
    return this.projects.delete(id, actor, request.requestId);
  }

  @Post(':id/publish')
  @RequirePermissions('projects.publish')
  publish(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentAdmin() actor: AdminIdentity,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.projects.publish(id, actor, request.requestId);
  }

  @Post(':id/unpublish')
  @RequirePermissions('projects.publish')
  unpublish(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentAdmin() actor: AdminIdentity,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.projects.unpublish(id, actor, request.requestId);
  }
}

@ApiTags('project-categories')
@Controller('project-categories')
export class PublicProjectCategoriesController {
  constructor(private readonly projects: ProjectsService) {}

  @Get()
  @Public()
  @ApiOkResponse({ description: 'Categories containing published projects only.' })
  list() {
    return this.projects.listPublicCategories();
  }
}

@ApiTags('admin-project-categories')
@ApiCookieAuth('session-cookie')
@Controller('admin/project-categories')
export class AdminProjectCategoriesController {
  constructor(private readonly projects: ProjectsService) {}

  @Get()
  @RequirePermissions('categories.manage')
  list(@Query() query: ContentListQueryDto) {
    return this.projects.listAdminCategories(query);
  }

  @Get(':id')
  @RequirePermissions('categories.manage')
  get(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.projects.getAdminCategory(id);
  }

  @Post()
  @RequirePermissions('categories.manage')
  @ApiCreatedResponse({ description: 'Project category created.' })
  create(
    @Body() dto: ProjectCategoryInputDto,
    @CurrentAdmin() actor: AdminIdentity,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.projects.createCategory(dto, actor, request.requestId);
  }

  @Patch(':id')
  @RequirePermissions('categories.manage')
  update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateProjectCategoryDto,
    @CurrentAdmin() actor: AdminIdentity,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.projects.updateCategory(id, dto, actor, request.requestId);
  }

  @Delete(':id')
  @RequirePermissions('categories.manage')
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentAdmin() actor: AdminIdentity,
    @Req() request: AuthenticatedRequest,
  ): Promise<void> {
    return this.projects.deleteCategory(id, actor, request.requestId);
  }
}

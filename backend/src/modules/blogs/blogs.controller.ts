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
  AdminBlogListQueryDto,
  BlogListQueryDto,
  ContentListQueryDto,
} from '../content/dto/content-query.dto';
import {
  BlogInputDto,
  ScheduleBlogDto,
  UpdateBlogDto,
} from './dto/blog-input.dto';
import {
  BlogCategoryInputDto,
  BlogTagInputDto,
  UpdateBlogCategoryDto,
  UpdateBlogTagDto,
} from './dto/blog-taxonomy.dto';
import { BlogsService } from './blogs.service';

@ApiTags('blogs')
@Controller('blogs')
export class PublicBlogsController {
  constructor(private readonly blogs: BlogsService) {}

  @Get()
  @Public()
  @ApiOkResponse({ description: 'Published blog articles with pagination.' })
  list(@Query() query: BlogListQueryDto) {
    return this.blogs.listPublic(query);
  }

  @Get(':slug')
  @Public()
  @ApiOkResponse({ description: 'Published blog article details.' })
  @ApiNotFoundResponse({ description: 'Article is not available.' })
  get(@Param('slug') slug: string) {
    return this.blogs.getPublicBySlug(slug);
  }
}

@ApiTags('admin-blogs')
@ApiCookieAuth('session-cookie')
@Controller('admin/blogs')
export class AdminBlogsController {
  constructor(private readonly blogs: BlogsService) {}

  @Get()
  @RequirePermissions('blogs.read')
  list(@Query() query: AdminBlogListQueryDto) {
    return this.blogs.listAdmin(query);
  }

  @Get(':id/preview')
  @RequirePermissions('blogs.read')
  @ApiOkResponse({ description: 'Protected preview of draft or unpublished content.' })
  getPreview(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.blogs.preview(id);
  }

  @Get(':id')
  @RequirePermissions('blogs.read')
  @ApiNotFoundResponse({ description: 'Article not found.' })
  get(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.blogs.getAdminById(id);
  }

  @Post()
  @RequirePermissions('blogs.create')
  @ApiCreatedResponse({ description: 'Blog article draft created.' })
  create(
    @Body() dto: BlogInputDto,
    @CurrentAdmin() actor: AdminIdentity,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.blogs.create(dto, actor, request.requestId);
  }

  @Patch(':id')
  @RequirePermissions('blogs.update')
  update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateBlogDto,
    @CurrentAdmin() actor: AdminIdentity,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.blogs.update(id, dto, actor, request.requestId);
  }

  @Delete(':id')
  @RequirePermissions('blogs.delete')
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentAdmin() actor: AdminIdentity,
    @Req() request: AuthenticatedRequest,
  ): Promise<void> {
    return this.blogs.delete(id, actor, request.requestId);
  }

  @Post(':id/publish')
  @RequirePermissions('blogs.publish')
  publish(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentAdmin() actor: AdminIdentity,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.blogs.publish(id, actor, request.requestId);
  }

  @Post(':id/unpublish')
  @RequirePermissions('blogs.publish')
  unpublish(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentAdmin() actor: AdminIdentity,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.blogs.unpublish(id, actor, request.requestId);
  }

  @Post(':id/schedule')
  @RequirePermissions('blogs.publish')
  schedule(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: ScheduleBlogDto,
    @CurrentAdmin() actor: AdminIdentity,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.blogs.schedule(id, dto, actor, request.requestId);
  }

  @Post(':id/archive')
  @RequirePermissions('blogs.delete')
  archive(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentAdmin() actor: AdminIdentity,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.blogs.archive(id, actor, request.requestId);
  }
}

@ApiTags('blog-categories')
@Controller('blog-categories')
export class PublicBlogCategoriesController {
  constructor(private readonly blogs: BlogsService) {}

  @Get()
  @Public()
  @ApiOkResponse({ description: 'Blog categories with published articles only.' })
  list() {
    return this.blogs.listPublicCategories();
  }
}

@ApiTags('admin-blog-categories')
@ApiCookieAuth('session-cookie')
@Controller('admin/blog-categories')
export class AdminBlogCategoriesController {
  constructor(private readonly blogs: BlogsService) {}

  @Get()
  @RequirePermissions('categories.manage')
  list(@Query() query: ContentListQueryDto) {
    return this.blogs.listAdminCategories(query);
  }

  @Get(':id')
  @RequirePermissions('categories.manage')
  get(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.blogs.getAdminCategory(id);
  }

  @Post()
  @RequirePermissions('categories.manage')
  @ApiCreatedResponse({ description: 'Blog category created.' })
  create(
    @Body() dto: BlogCategoryInputDto,
    @CurrentAdmin() actor: AdminIdentity,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.blogs.createCategory(dto, actor, request.requestId);
  }

  @Patch(':id')
  @RequirePermissions('categories.manage')
  update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateBlogCategoryDto,
    @CurrentAdmin() actor: AdminIdentity,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.blogs.updateCategory(id, dto, actor, request.requestId);
  }

  @Delete(':id')
  @RequirePermissions('categories.manage')
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentAdmin() actor: AdminIdentity,
    @Req() request: AuthenticatedRequest,
  ): Promise<void> {
    return this.blogs.deleteCategory(id, actor, request.requestId);
  }
}

@ApiTags('blog-tags')
@Controller('blog-tags')
export class PublicBlogTagsController {
  constructor(private readonly blogs: BlogsService) {}

  @Get()
  @Public()
  @ApiOkResponse({ description: 'Blog tags with published articles only.' })
  list() {
    return this.blogs.listPublicTags();
  }
}

@ApiTags('admin-blog-tags')
@ApiCookieAuth('session-cookie')
@Controller('admin/blog-tags')
export class AdminBlogTagsController {
  constructor(private readonly blogs: BlogsService) {}

  @Get()
  @RequirePermissions('categories.manage')
  list(@Query() query: ContentListQueryDto) {
    return this.blogs.listAdminTags(query);
  }

  @Get(':id')
  @RequirePermissions('categories.manage')
  get(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.blogs.getAdminTag(id);
  }

  @Post()
  @RequirePermissions('categories.manage')
  @ApiCreatedResponse({ description: 'Blog tag created.' })
  create(
    @Body() dto: BlogTagInputDto,
    @CurrentAdmin() actor: AdminIdentity,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.blogs.createTag(dto, actor, request.requestId);
  }

  @Patch(':id')
  @RequirePermissions('categories.manage')
  update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateBlogTagDto,
    @CurrentAdmin() actor: AdminIdentity,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.blogs.updateTag(id, dto, actor, request.requestId);
  }

  @Delete(':id')
  @RequirePermissions('categories.manage')
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentAdmin() actor: AdminIdentity,
    @Req() request: AuthenticatedRequest,
  ): Promise<void> {
    return this.blogs.deleteTag(id, actor, request.requestId);
  }
}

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
import type { AdminIdentity, AuthenticatedRequest } from '../../common/types/auth.types';
import { TestimonialInputDto, UpdateTestimonialDto } from './dto/testimonial-input.dto';
import { TestimonialQueryDto } from './dto/testimonial-query.dto';
import { TestimonialsService } from './testimonials.service';

@ApiTags('testimonials')
@Controller('testimonials')
export class PublicTestimonialsController {
  constructor(private readonly testimonials: TestimonialsService) {}

  @Get()
  @Public()
  @Header('Cache-Control', 'no-store')
  @ApiOkResponse({ description: 'Approved and visible testimonials only.' })
  list(@Query() query: TestimonialQueryDto) {
    return this.testimonials.listPublic(query);
  }
}

@ApiTags('admin-testimonials')
@ApiCookieAuth('session-cookie')
@Controller('admin/testimonials')
export class AdminTestimonialsController {
  constructor(private readonly testimonials: TestimonialsService) {}

  @Get()
  @Header('Cache-Control', 'no-store')
  @RequirePermissions('testimonials.manage')
  list(@Query() query: TestimonialQueryDto) {
    return this.testimonials.listAdmin(query);
  }

  @Get(':id')
  @Header('Cache-Control', 'no-store')
  @RequirePermissions('testimonials.manage')
  @ApiNotFoundResponse({ description: 'Testimonial not found.' })
  get(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.testimonials.getAdmin(id);
  }

  @Post()
  @Header('Cache-Control', 'no-store')
  @RequirePermissions('testimonials.manage')
  @ApiCreatedResponse({ description: 'Unpublished testimonial created.' })
  create(
    @Body() dto: TestimonialInputDto,
    @CurrentAdmin() actor: AdminIdentity,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.testimonials.create(dto, actor, request.requestId);
  }

  @Patch(':id')
  @Header('Cache-Control', 'no-store')
  @RequirePermissions('testimonials.manage')
  update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateTestimonialDto,
    @CurrentAdmin() actor: AdminIdentity,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.testimonials.update(id, dto, actor, request.requestId);
  }

  @Post(':id/publish')
  @Header('Cache-Control', 'no-store')
  @RequirePermissions('testimonials.manage')
  publish(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentAdmin() actor: AdminIdentity,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.testimonials.publish(id, actor, request.requestId);
  }

  @Post(':id/unpublish')
  @Header('Cache-Control', 'no-store')
  @RequirePermissions('testimonials.manage')
  unpublish(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentAdmin() actor: AdminIdentity,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.testimonials.unpublish(id, actor, request.requestId);
  }

  @Delete(':id')
  @Header('Cache-Control', 'no-store')
  @RequirePermissions('testimonials.manage')
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentAdmin() actor: AdminIdentity,
    @Req() request: AuthenticatedRequest,
  ): Promise<void> {
    return this.testimonials.delete(id, actor, request.requestId);
  }
}

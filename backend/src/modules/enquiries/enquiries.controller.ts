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
import { Throttle } from '@nestjs/throttler';
import {
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiHeader,
  ApiOkResponse,
  ApiTags,
  ApiTooManyRequestsResponse,
} from '@nestjs/swagger';

import { CurrentAdmin } from '../../common/decorators/current-admin.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import type { AdminIdentity, AuthenticatedRequest } from '../../common/types/auth.types';
import { CreateEnquiryDto } from './dto/create-enquiry.dto';
import { CreateEnquiryNoteDto } from './dto/create-enquiry-note.dto';
import { EnquiryListQueryDto } from './dto/enquiry-query.dto';
import { UpdateEnquiryStatusDto } from './dto/update-enquiry-status.dto';
import { EnquiriesService } from './enquiries.service';

@ApiTags('enquiries')
@Controller('enquiries')
export class PublicEnquiriesController {
  constructor(private readonly enquiries: EnquiriesService) {}

  @Post()
  @Public()
  @HttpCode(HttpStatus.CREATED)
  @Header('Cache-Control', 'no-store')
  @Throttle({ default: { limit: 5, ttl: 10 * 60_000 } })
  @ApiHeader({ name: 'X-CSRF-Token', required: true })
  @ApiHeader({ name: 'Origin', required: true })
  @ApiForbiddenResponse({ description: 'Untrusted origin or invalid CSRF token.' })
  @ApiTooManyRequestsResponse({ description: 'Public enquiry submission rate limit exceeded.' })
  @ApiCreatedResponse({ description: 'Enquiry received.' })
  create(@Body() dto: CreateEnquiryDto) {
    return this.enquiries.create(dto).then((data) => ({
      success: true,
      message: 'Your enquiry has been received',
      data,
    }));
  }
}

@ApiTags('admin-enquiries')
@ApiCookieAuth('session-cookie')
@Controller('admin/enquiries')
export class AdminEnquiriesController {
  constructor(private readonly enquiries: EnquiriesService) {}

  @Get()
  @RequirePermissions('enquiries.read')
  @Header('Cache-Control', 'no-store')
  @ApiOkResponse({ description: 'Administrative enquiry listing.' })
  list(@Query() query: EnquiryListQueryDto) {
    return this.enquiries.list(query);
  }

  @Get(':id')
  @RequirePermissions('enquiries.read')
  @Header('Cache-Control', 'no-store')
  @ApiOkResponse({ description: 'Administrative enquiry details.' })
  get(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.enquiries.get(id);
  }

  @Patch(':id/status')
  @RequirePermissions('enquiries.update')
  @Header('Cache-Control', 'no-store')
  @ApiOkResponse({ description: 'Enquiry status updated.' })
  updateStatus(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateEnquiryStatusDto,
    @CurrentAdmin() actor: AdminIdentity,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.enquiries.updateStatus(id, dto, actor, request.requestId);
  }

  @Get(':id/notes')
  @RequirePermissions('enquiries.update')
  @Header('Cache-Control', 'no-store')
  @ApiOkResponse({ description: 'Internal enquiry notes.' })
  listNotes(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.enquiries.listNotes(id);
  }

  @Post(':id/notes')
  @RequirePermissions('enquiries.update')
  @HttpCode(HttpStatus.CREATED)
  @Header('Cache-Control', 'no-store')
  @ApiOkResponse({ description: 'Internal enquiry note created.' })
  createNote(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: CreateEnquiryNoteDto,
    @CurrentAdmin() actor: AdminIdentity,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.enquiries.addNote(id, dto, actor, request.requestId);
  }

  @Delete(':id')
  @RequirePermissions('enquiries.delete')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Header('Cache-Control', 'no-store')
  delete(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentAdmin() actor: AdminIdentity,
    @Req() request: AuthenticatedRequest,
  ): Promise<void> {
    return this.enquiries.delete(id, actor, request.requestId);
  }
}

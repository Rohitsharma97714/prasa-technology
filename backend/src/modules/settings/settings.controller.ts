import {
  Body,
  Controller,
  Get,
  Header,
  Param,
  Patch,
  Req,
} from '@nestjs/common';
import {
  ApiCookieAuth,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';

import { CurrentAdmin } from '../../common/decorators/current-admin.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import type { AdminIdentity, AuthenticatedRequest } from '../../common/types/auth.types';
import { UpdateSettingDto } from './dto/update-setting.dto';
import { SettingsService } from './settings.service';

@ApiTags('settings')
@Controller('settings')
export class PublicSettingsController {
  constructor(private readonly settings: SettingsService) {}

  @Get('public')
  @Public()
  @Header('Cache-Control', 'no-store')
  @ApiOkResponse({ description: 'Registered public website settings only.' })
  list() {
    return this.settings.listPublic();
  }
}

@ApiTags('admin-settings')
@ApiCookieAuth('session-cookie')
@Controller('admin/settings')
export class AdminSettingsController {
  constructor(private readonly settings: SettingsService) {}

  @Get()
  @Header('Cache-Control', 'no-store')
  @RequirePermissions('settings.manage')
  list() {
    return this.settings.listAdmin();
  }

  @Get(':key')
  @Header('Cache-Control', 'no-store')
  @RequirePermissions('settings.manage')
  get(@Param('key') key: string) {
    return this.settings.getAdmin(key);
  }

  @Patch(':key')
  @Header('Cache-Control', 'no-store')
  @RequirePermissions('settings.manage')
  @ApiOkResponse({ description: 'Registered setting updated and audited.' })
  update(
    @Param('key') key: string,
    @Body() dto: UpdateSettingDto,
    @CurrentAdmin() actor: AdminIdentity,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.settings.update(key, dto.value, actor, request.requestId);
  }
}

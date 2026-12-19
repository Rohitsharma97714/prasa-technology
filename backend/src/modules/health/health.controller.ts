import { Controller, Get } from '@nestjs/common';
import {
  ApiOkResponse,
  ApiServiceUnavailableResponse,
  ApiTags,
} from '@nestjs/swagger';

import { Public } from '../../common/decorators/public.decorator';
import { HealthService } from './health.service';

@ApiTags('health')
@Public()
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get('live')
  @ApiOkResponse({
    description: 'The application process is running.',
    schema: {
      example: {
        success: true,
        message: 'Request successful',
        data: { status: 'ok' },
      },
    },
  })
  live(): { status: 'ok' } {
    return this.healthService.live();
  }

  @Get('ready')
  @ApiOkResponse({
    description: 'The application can reach PostgreSQL.',
    schema: {
      example: {
        success: true,
        message: 'Request successful',
        data: { status: 'ok' },
      },
    },
  })
  @ApiServiceUnavailableResponse({
    description: 'PostgreSQL is unavailable.',
  })
  ready(): Promise<{ status: 'ok' }> {
    return this.healthService.ready();
  }
}

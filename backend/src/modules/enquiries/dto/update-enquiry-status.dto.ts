import { IsIn } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateEnquiryStatusDto {
  @ApiProperty({ enum: ['NEW', 'CONTACTED', 'IN_PROGRESS', 'CLOSED'] })
  @IsIn(['NEW', 'CONTACTED', 'IN_PROGRESS', 'CLOSED'])
  status!: 'NEW' | 'CONTACTED' | 'IN_PROGRESS' | 'CLOSED';
}

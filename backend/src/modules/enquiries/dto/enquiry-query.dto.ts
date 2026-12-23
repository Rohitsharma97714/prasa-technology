import { Transform, Type } from 'class-transformer';
import { IsIn, IsInt, IsISO8601, IsOptional, IsString, IsUUID, Max, MaxLength, Min } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class EnquiryListQueryDto {
  @ApiPropertyOptional({ default: 1, minimum: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({ default: 10, minimum: 1, maximum: 100 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;

  @ApiPropertyOptional({ enum: ['NEW', 'CONTACTED', 'IN_PROGRESS', 'CLOSED'] })
  @IsOptional()
  @IsIn(['NEW', 'CONTACTED', 'IN_PROGRESS', 'CLOSED'])
  status?: 'NEW' | 'CONTACTED' | 'IN_PROGRESS' | 'CLOSED';

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID('4')
  serviceId?: string;

  @ApiPropertyOptional({ enum: ['CONTACT_FORM', 'QUOTE_FORM'] })
  @IsOptional()
  @IsIn(['CONTACT_FORM', 'QUOTE_FORM'])
  source?: 'CONTACT_FORM' | 'QUOTE_FORM';

  @ApiPropertyOptional({ maxLength: 100 })
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(100)
  search?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsISO8601({ strict: true })
  fromDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsISO8601({ strict: true })
  toDate?: string;

  @ApiPropertyOptional({ enum: ['newest', 'oldest', 'status'] })
  @IsOptional()
  @IsIn(['newest', 'oldest', 'status'])
  sort?: 'newest' | 'oldest' | 'status';
}

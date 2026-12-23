import { Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsIn,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';
import { MediaType, MediaVisibility } from '../../../generated/prisma/client';

export class MediaQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100_000)
  page = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit = 20;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  search?: string;

  @IsOptional()
  @IsEnum(MediaType)
  mediaType?: MediaType;

  @ValidateIf((_, value: unknown) => value !== undefined)
  @IsEnum(MediaVisibility)
  visibility?: MediaVisibility;

  @IsOptional()
  @IsIn(['newest', 'oldest', 'name', 'size'])
  sort?: 'newest' | 'oldest' | 'name' | 'size';
}

export class PublicMediaQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100_000)
  page = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit = 20;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  search?: string;

  @IsOptional()
  @IsIn(['IMAGE'])
  mediaType?: 'IMAGE';
}

export class UpdateMediaDto {
  @IsOptional()
  @IsString()
  @MaxLength(250)
  altText?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(250)
  caption?: string | null;

  @ValidateIf((_, value: unknown) => value !== undefined)
  @IsEnum(MediaVisibility)
  visibility?: MediaVisibility;
}

import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize, ArrayUnique, IsArray, IsBoolean, IsEmail, IsISO8601,
  IsInt, IsString, IsUUID, Matches, Max, MaxLength, Min, MinLength,
  ValidateIf,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

const optional = (_object: unknown, value: unknown) => value !== undefined;
const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;
const email = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim().toLowerCase() : value;

export class PageQueryDto {
  @ApiPropertyOptional()
  @ValidateIf(optional) @Type(() => Number) @IsInt() @Min(1) @Max(100_000)
  page?: number;

  @ApiPropertyOptional()
  @ValidateIf(optional) @Type(() => Number) @IsInt() @Min(1) @Max(100)
  limit?: number;
}

export class UserQueryDto extends PageQueryDto {
  @ApiPropertyOptional()
  @ValidateIf(optional) @Transform(trim) @IsString() @MaxLength(100)
  search?: string;

  @ApiPropertyOptional()
  @ValidateIf(optional) @IsUUID()
  roleId?: string;

  @ApiPropertyOptional({ enum: ['true', 'false'] })
  @ValidateIf(optional)
  @Transform(({ value }) => value === 'true' ? true : value === 'false' ? false : value)
  @IsBoolean()
  isActive?: boolean;
}

export class CreateUserDto {
  @ApiProperty()
  @Transform(trim) @IsString() @MinLength(1) @MaxLength(120)
  fullName!: string;

  @ApiProperty()
  @Transform(email) @IsEmail() @MaxLength(254)
  email!: string;

  @ApiProperty({ writeOnly: true, minLength: 15 })
  @IsString() @MinLength(15) @MaxLength(1024)
  password!: string;

  @ApiProperty()
  @IsUUID()
  roleId!: string;
}

export class UpdateUserDto {
  @ApiPropertyOptional()
  @ValidateIf(optional) @Transform(trim) @IsString() @MinLength(1) @MaxLength(120)
  fullName?: string;

  @ApiPropertyOptional()
  @ValidateIf(optional) @Transform(email) @IsEmail() @MaxLength(254)
  email?: string;

  @ApiPropertyOptional()
  @ValidateIf(optional) @IsUUID()
  roleId?: string;
}

export class PermissionCodesDto {
  @ApiProperty({ type: [String] })
  @IsArray() @ArrayUnique() @ArrayMaxSize(29)
  @IsString({ each: true }) @MaxLength(100, { each: true })
  permissions!: string[];
}

export class CreateRoleDto extends PermissionCodesDto {
  @ApiProperty()
  @Transform(trim) @IsString() @Matches(/^[A-Z][A-Z0-9_]{1,49}$/)
  name!: string;

  @ApiPropertyOptional()
  @ValidateIf(optional) @Transform(trim) @IsString() @MaxLength(500)
  description?: string;
}

export class UpdateRoleDto {
  @ApiPropertyOptional()
  @ValidateIf(optional) @Transform(trim) @IsString() @Matches(/^[A-Z][A-Z0-9_]{1,49}$/)
  name?: string;

  @ApiPropertyOptional()
  @ValidateIf(optional) @Transform(trim) @IsString() @MaxLength(500)
  description?: string;
}

export class AuditQueryDto extends PageQueryDto {
  @ApiPropertyOptional()
  @ValidateIf(optional) @IsUUID()
  adminId?: string;

  @ApiPropertyOptional()
  @ValidateIf(optional) @IsString() @MaxLength(100)
  action?: string;

  @ApiPropertyOptional()
  @ValidateIf(optional) @IsString() @MaxLength(80)
  entityType?: string;

  @ApiPropertyOptional()
  @ValidateIf(optional) @IsISO8601({ strict: true })
  fromDate?: string;

  @ApiPropertyOptional()
  @ValidateIf(optional) @IsISO8601({ strict: true })
  toDate?: string;
}

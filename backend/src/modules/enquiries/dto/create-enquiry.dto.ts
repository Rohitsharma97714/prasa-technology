import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsEmail,
  IsIn,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateEnquiryDto {
  @ApiProperty({ minLength: 2, maxLength: 100 })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : value))
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  fullName!: string;

  @ApiProperty({ maxLength: 254 })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsEmail()
  @MaxLength(254)
  email!: string;

  @ApiProperty({ minLength: 7, maxLength: 30 })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().replace(/[\s()-]/g, '') : value))
  @IsString()
  @MinLength(7)
  @MaxLength(30)
  phone!: string;

  @ApiPropertyOptional({ maxLength: 150, nullable: true })
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : value))
  @IsString()
  @MaxLength(150)
  companyName?: string;

  @ApiProperty({ format: 'uuid' })
  @IsUUID('4')
  serviceId!: string;

  @ApiProperty({ minLength: 5, maxLength: 150 })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : value))
  @IsString()
  @MinLength(5)
  @MaxLength(150)
  subject!: string;

  @ApiProperty({ minLength: 20, maxLength: 3000 })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(20)
  @MaxLength(3000)
  message!: string;

  @ApiPropertyOptional({ maxLength: 100, nullable: true })
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : value))
  @IsString()
  @MaxLength(100)
  budget?: string;

  @ApiProperty({ type: Boolean })
  @IsBoolean()
  privacyConsent!: boolean;

  @ApiProperty({ enum: ['CONTACT_FORM', 'QUOTE_FORM'] })
  @IsIn(['CONTACT_FORM', 'QUOTE_FORM'])
  source!: 'CONTACT_FORM' | 'QUOTE_FORM';
}

import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import {
  ApiProperty,
  ApiPropertyOptional,
  PartialType,
} from '@nestjs/swagger';

export class ServiceFeatureInputDto {
  @ApiProperty({ maxLength: 100 })
  @IsString()
  @MaxLength(100)
  title!: string;

  @ApiProperty({ maxLength: 500 })
  @IsString()
  @MaxLength(500)
  description!: string;
}

export class ServiceBenefitInputDto extends ServiceFeatureInputDto {}

export class ServiceProcessStepInputDto extends ServiceFeatureInputDto {}

export class ServiceFaqInputDto {
  @ApiProperty({ maxLength: 300 })
  @IsString()
  @MaxLength(300)
  question!: string;

  @ApiProperty({ maxLength: 2000 })
  @IsString()
  @MaxLength(2000)
  answer!: string;
}

export class ServiceInputDto {
  @ApiProperty({ maxLength: 150 })
  @IsString()
  @MaxLength(150)
  title!: string;

  @ApiProperty({ maxLength: 180 })
  @IsString()
  @MaxLength(180)
  slug!: string;

  @ApiProperty({ maxLength: 500 })
  @IsString()
  @MaxLength(500)
  shortDescription!: string;

  @ApiProperty()
  @IsString()
  @MaxLength(30_000)
  description!: string;

  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  @IsOptional()
  @IsUUID()
  featuredMediaId?: string | null;

  @ApiPropertyOptional({ type: [ServiceFeatureInputDto], nullable: true })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(30)
  @ValidateNested({ each: true })
  @Type(() => ServiceFeatureInputDto)
  features?: ServiceFeatureInputDto[] | null;

  @ApiPropertyOptional({ type: [ServiceBenefitInputDto], nullable: true })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(30)
  @ValidateNested({ each: true })
  @Type(() => ServiceBenefitInputDto)
  benefits?: ServiceBenefitInputDto[] | null;

  @ApiPropertyOptional({ type: [ServiceProcessStepInputDto], nullable: true })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @ValidateNested({ each: true })
  @Type(() => ServiceProcessStepInputDto)
  processSteps?: ServiceProcessStepInputDto[] | null;

  @ApiPropertyOptional({ type: [String], maxItems: 40 })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(40)
  @IsString({ each: true })
  @MaxLength(80, { each: true })
  technologies?: string[] | null;

  @ApiPropertyOptional({ type: [ServiceFaqInputDto], nullable: true })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(30)
  @ValidateNested({ each: true })
  @Type(() => ServiceFaqInputDto)
  faqs?: ServiceFaqInputDto[] | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean;

  @ApiPropertyOptional({ minimum: 0, maximum: 100_000 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100_000)
  displayOrder?: number;

  @ApiPropertyOptional({ maxLength: 150, nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(150)
  seoTitle?: string | null;

  @ApiPropertyOptional({ maxLength: 320, nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(320)
  metaDescription?: string | null;
}

export class UpdateServiceDto extends PartialType(ServiceInputDto) {}

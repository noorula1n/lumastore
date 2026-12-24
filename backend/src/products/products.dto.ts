import { IsBoolean, IsInt, IsNumber, IsOptional, IsString, IsUrl, Max, MaxLength, Min, MinLength } from 'class-validator';
import { IfDefined, Trim } from '../common/dto-helpers';

export class ListProductsQueryDto {
  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(50)
  category?: string;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(100)
  search?: string;
}

export class CreateProductDto {
  @Trim() @IsString() @MinLength(2) @MaxLength(150)
  name: string;

  @Trim() @IsString() @MinLength(2) @MaxLength(50)
  category: string;

  @IsNumber({ maxDecimalPlaces: 2 }) @Min(0) @Max(1_000_000)
  price: number;

  @IfDefined() @IsInt() @Min(1) @Max(5)
  rating?: number;

  @IsOptional() @Trim() @IsString() @MaxLength(20)
  badge?: string;

  @IsOptional() @Trim() @IsString() @MaxLength(30)
  badgeClass?: string;

  @Trim() @IsUrl() @MaxLength(1000)
  imageUrl: string;

  @IfDefined() @IsBoolean()
  active?: boolean;
}

export class UpdateProductDto {
  @IfDefined() @Trim() @IsString() @MinLength(2) @MaxLength(150)
  name?: string;

  @IfDefined() @Trim() @IsString() @MinLength(2) @MaxLength(50)
  category?: string;

  @IfDefined() @IsNumber({ maxDecimalPlaces: 2 }) @Min(0) @Max(1_000_000)
  price?: number;

  @IfDefined() @IsInt() @Min(1) @Max(5)
  rating?: number;

  @IfDefined() @Trim() @IsString() @MaxLength(20)
  badge?: string;

  @IfDefined() @Trim() @IsString() @MaxLength(30)
  badgeClass?: string;

  @IfDefined() @Trim() @IsUrl() @MaxLength(1000)
  imageUrl?: string;

  @IfDefined() @IsBoolean()
  active?: boolean;
}

import { IsBoolean, IsEnum, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { PaginationQueryDto } from '@common/dto/pagination.dto';
import { ProductCategory } from './product-category.enum';

export enum ProductSortOption {
  DEFAULT = 'default',
  PRICE_ASC = 'price_asc',
  PRICE_DESC = 'price_desc',
  NAME_ASC = 'name_asc',
}

export class ProductQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsEnum(ProductCategory, {
    message:
      'category must be one of: insecticide, fungicide, herbicide, bactericide, nematicide, pgr, seed, fertilizer',
  })
  category?: ProductCategory;

  @IsOptional()
  @IsString()
  brand?: string;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  minPrice?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  maxPrice?: number;

  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true || value === 1 || value === '1')
  @IsBoolean()
  inStockOnly?: boolean;

  @IsOptional()
  @IsEnum(ProductSortOption)
  sortBy?: ProductSortOption;
}

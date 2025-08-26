import {
    IsOptional,
    IsString,
    IsNumber,
    IsEnum,
    IsUUID,
    Min,
    Max,
    IsDateString
} from 'class-validator';
import { Type } from 'class-transformer';

export enum ProductSortBy {
    CREATED_AT = 'createdAt',
    PRICE = 'price',
    NAME = 'name'
}

export enum SortOrder {
    ASC = 'asc',
    DESC = 'desc'
}

export class GetProductsParamsDto {
    // Pagination
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    @Min(1)
    page?: number;

    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    @Min(1)
    @Max(100)
    limit?: number;

    // Search filters
    @IsOptional()
    @IsString()
    name?: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    minPrice?: number;

    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    maxPrice?: number;

    @IsOptional()
    @IsUUID()
    categoryId?: string;

    @IsOptional()
    @IsDateString()
    createdAfter?: string;

    @IsOptional()
    @IsDateString()
    createdBefore?: string;

    // Sorting
    @IsOptional()
    @IsEnum(ProductSortBy)
    sortBy?: ProductSortBy;

    @IsOptional()
    @IsEnum(SortOrder)
    sortOrder?: SortOrder;
}

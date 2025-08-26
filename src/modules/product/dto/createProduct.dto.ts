import { IsNotEmpty, IsOptional, IsString, IsArray, IsNumber, IsUUID, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateProductDto {
    @IsNotEmpty()
    @IsString()
    name: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsNotEmpty()
    @Type(() => Number)
    @IsNumber({ maxDecimalPlaces: 0 }) // sesuai Prisma Int
    @Min(0)
    price: number;

    @IsNotEmpty()
    @IsUUID()
    categoryId: string;

    @IsOptional()
    @IsArray()
    @IsUUID('4', { each: true })
    tagId?: string[];
}

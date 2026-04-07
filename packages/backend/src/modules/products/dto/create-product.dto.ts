import { Type } from 'class-transformer';
import {
    IsInt,
    IsNumber,
    IsOptional,
    IsString,
    Max,
    Min,
} from 'class-validator';

export class CreateProductDto {
    @IsOptional()
    @IsString()
    slug?: string;

    @IsString()
    brand!: string;

    @IsString()
    model!: string;

    @IsString()
    socket!: string;

    @Type(() => Number)
    @IsInt()
    @Min(1)
    cores!: number;

    @Type(() => Number)
    @IsInt()
    @Min(1)
    threads!: number;

    @Type(() => Number)
    @IsNumber()
    @Min(0.1)
    baseClockGHz!: number;

    @Type(() => Number)
    @IsNumber()
    @Min(0.1)
    boostClockGHz!: number;

    @Type(() => Number)
    @IsInt()
    @Min(1)
    tdpWatts!: number;

    @Type(() => Number)
    @IsInt()
    @Min(1)
    benchmarkScore!: number;

    @Type(() => Number)
    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(1)
    priceUSD!: number;

    @Type(() => Number)
    @IsInt()
    @Min(0)
    @Max(9999)
    stock!: number;

    @IsString()
    category!: string;
}

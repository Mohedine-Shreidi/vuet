import { Type } from 'class-transformer';
import {
    IsInt,
    IsNumber,
    IsOptional,
    IsString,
    Max,
    Min,
} from 'class-validator';

export class UpdateProductDto {
    @IsOptional()
    @IsString()
    slug?: string;

    @IsOptional()
    @IsString()
    brand?: string;

    @IsOptional()
    @IsString()
    model?: string;

    @IsOptional()
    @IsString()
    socket?: string;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    cores?: number;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    threads?: number;

    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    @Min(0.1)
    baseClockGHz?: number;

    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    @Min(0.1)
    boostClockGHz?: number;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    tdpWatts?: number;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    benchmarkScore?: number;

    @IsOptional()
    @Type(() => Number)
    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(1)
    priceUSD?: number;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(0)
    @Max(9999)
    stock?: number;

    @IsOptional()
    @IsString()
    category?: string;
}

import {
    BadRequestException,
    ConflictException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { Prisma, Product } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import { QueryProductsDto } from './dto/query-products.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductsService {
    constructor(private readonly prisma: PrismaService) { }

    async findAll(query: QueryProductsDto) {
        const page = query.page ?? 1;
        const limit = query.limit ?? 12;

        const where: Prisma.ProductWhereInput = {
            brand: query.brand ? { equals: query.brand, mode: 'insensitive' } : undefined,
            category: query.category
                ? { equals: query.category, mode: 'insensitive' }
                : undefined,
            priceUSD: {
                gte: query.minPrice,
                lte: query.maxPrice,
            },
            OR: query.search
                ? [
                    { model: { contains: query.search, mode: 'insensitive' } },
                    { slug: { contains: query.search, mode: 'insensitive' } },
                ]
                : undefined,
        };

        const orderBy: Prisma.ProductOrderByWithRelationInput =
            query.sort === 'price-asc'
                ? { priceUSD: 'asc' }
                : query.sort === 'price-desc'
                    ? { priceUSD: 'desc' }
                    : { benchmarkScore: 'desc' };

        const [items, total] = await this.prisma.$transaction([
            this.prisma.product.findMany({
                where,
                orderBy,
                skip: (page - 1) * limit,
                take: limit,
            }),
            this.prisma.product.count({ where }),
        ]);

        return {
            items: items.map(this.mapProduct),
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        };
    }

    async findOneBySlug(slug: string) {
        const product = await this.prisma.product.findUnique({ where: { slug } });

        if (!product) {
            throw new NotFoundException('Product not found.');
        }

        return this.mapProduct(product);
    }

    async create(dto: CreateProductDto) {
        const slug = this.resolveSlug(dto.slug, dto.brand, dto.model);

        try {
            const created = await this.prisma.product.create({
                data: {
                    slug,
                    brand: dto.brand,
                    model: dto.model,
                    socket: dto.socket,
                    cores: dto.cores,
                    threads: dto.threads,
                    baseClockGHz: dto.baseClockGHz,
                    boostClockGHz: dto.boostClockGHz,
                    tdpWatts: dto.tdpWatts,
                    benchmarkScore: dto.benchmarkScore,
                    priceUSD: dto.priceUSD,
                    stock: dto.stock,
                    category: dto.category,
                },
            });

            return this.mapProduct(created);
        } catch (error) {
            this.handleWriteError(error);
        }
    }

    async update(id: string, dto: UpdateProductDto) {
        const existing = await this.prisma.product.findUnique({ where: { id } });
        if (!existing) {
            throw new NotFoundException('Product not found.');
        }

        const nextBrand = dto.brand ?? existing.brand;
        const nextModel = dto.model ?? existing.model;
        const slug =
            dto.slug === undefined
                ? undefined
                : this.resolveSlug(dto.slug, nextBrand, nextModel);

        const data: Prisma.ProductUpdateInput = {
            slug,
            brand: dto.brand,
            model: dto.model,
            socket: dto.socket,
            cores: dto.cores,
            threads: dto.threads,
            baseClockGHz: dto.baseClockGHz,
            boostClockGHz: dto.boostClockGHz,
            tdpWatts: dto.tdpWatts,
            benchmarkScore: dto.benchmarkScore,
            priceUSD: dto.priceUSD,
            stock: dto.stock,
            category: dto.category,
        };

        if (Object.values(data).every((value) => value === undefined)) {
            return this.mapProduct(existing);
        }

        try {
            const updated = await this.prisma.product.update({
                where: { id },
                data,
            });

            return this.mapProduct(updated);
        } catch (error) {
            this.handleWriteError(error);
        }
    }

    async remove(id: string) {
        const existing = await this.prisma.product.findUnique({ where: { id } });
        if (!existing) {
            throw new NotFoundException('Product not found.');
        }

        try {
            await this.prisma.product.delete({ where: { id } });
            return { id, deleted: true };
        } catch (error) {
            if (
                error instanceof Prisma.PrismaClientKnownRequestError &&
                error.code === 'P2003'
            ) {
                throw new BadRequestException(
                    'Product cannot be deleted because it is referenced by existing orders.',
                );
            }

            throw error;
        }
    }

    private mapProduct(product: Product) {
        return {
            ...product,
            priceUSD: Number(product.priceUSD),
        };
    }

    private resolveSlug(slug: string | undefined, brand: string, model: string) {
        const candidate = (slug ?? `${brand}-${model}`).trim().toLowerCase();
        return candidate
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '');
    }

    private handleWriteError(error: unknown): never {
        if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === 'P2002'
        ) {
            throw new ConflictException('A product with this slug already exists.');
        }

        throw error;
    }
}

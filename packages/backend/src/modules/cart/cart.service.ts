import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AddCartItemDto } from './dto/add-cart-item.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';

@Injectable()
export class CartService {
    constructor(private readonly prisma: PrismaService) { }

    async getCart(userId: string) {
        const cart = await this.prisma.cart.findUnique({
            where: { userId },
            include: {
                items: {
                    include: {
                        product: true,
                    },
                    orderBy: { createdAt: 'desc' },
                },
            },
        });

        if (!cart) {
            return {
                id: null,
                items: [],
                itemCount: 0,
                totalUSD: 0,
            };
        }

        return this.toCartResponse(cart);
    }

    async addItem(userId: string, dto: AddCartItemDto) {
        const product = await this.prisma.product.findUnique({
            where: { id: dto.productId },
        });

        if (!product) {
            throw new NotFoundException('Product not found.');
        }

        const cart = await this.ensureCart(userId);

        const existingItem = await this.prisma.cartItem.findUnique({
            where: {
                cartId_productId: {
                    cartId: cart.id,
                    productId: dto.productId,
                },
            },
        });

        const nextQuantity = (existingItem?.quantity ?? 0) + dto.quantity;

        if (nextQuantity > product.stock) {
            throw new BadRequestException('Requested quantity exceeds stock.');
        }

        await this.prisma.cartItem.upsert({
            where: {
                cartId_productId: {
                    cartId: cart.id,
                    productId: dto.productId,
                },
            },
            update: {
                quantity: nextQuantity,
            },
            create: {
                cartId: cart.id,
                productId: dto.productId,
                quantity: dto.quantity,
            },
        });

        return this.getCart(userId);
    }

    async updateItem(userId: string, productId: string, dto: UpdateCartItemDto) {
        const cart = await this.prisma.cart.findUnique({
            where: { userId },
        });

        if (!cart) {
            throw new NotFoundException('Cart not found.');
        }

        const existingItem = await this.prisma.cartItem.findUnique({
            where: {
                cartId_productId: {
                    cartId: cart.id,
                    productId,
                },
            },
            include: { product: true },
        });

        if (!existingItem) {
            throw new NotFoundException('Cart item not found.');
        }

        if (dto.quantity > existingItem.product.stock) {
            throw new BadRequestException('Requested quantity exceeds stock.');
        }

        await this.prisma.cartItem.update({
            where: {
                cartId_productId: {
                    cartId: cart.id,
                    productId,
                },
            },
            data: {
                quantity: dto.quantity,
            },
        });

        return this.getCart(userId);
    }

    async removeItem(userId: string, productId: string) {
        const cart = await this.prisma.cart.findUnique({
            where: { userId },
        });

        if (!cart) {
            return this.getCart(userId);
        }

        await this.prisma.cartItem.deleteMany({
            where: {
                cartId: cart.id,
                productId,
            },
        });

        return this.getCart(userId);
    }

    private async ensureCart(userId: string) {
        const existing = await this.prisma.cart.findUnique({ where: { userId } });

        if (existing) {
            return existing;
        }

        return this.prisma.cart.create({
            data: { userId },
        });
    }

    private toCartResponse(cart: {
        id: string;
        items: Array<{
            quantity: number;
            product: {
                id: string;
                slug: string;
                brand: string;
                model: string;
                priceUSD: { toString(): string };
                stock: number;
            };
        }>;
    }) {
        const items = cart.items.map((item) => {
            const priceUSD = Number(item.product.priceUSD.toString());
            return {
                productId: item.product.id,
                slug: item.product.slug,
                model: item.product.model,
                brand: item.product.brand,
                quantity: item.quantity,
                unitPriceUSD: priceUSD,
                lineTotalUSD: Number((priceUSD * item.quantity).toFixed(2)),
                stock: item.product.stock,
            };
        });

        const itemCount = items.reduce((acc, item) => acc + item.quantity, 0);
        const totalUSD = Number(
            items.reduce((acc, item) => acc + item.lineTotalUSD, 0).toFixed(2),
        );

        return {
            id: cart.id,
            items,
            itemCount,
            totalUSD,
        };
    }
}

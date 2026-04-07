import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class OrdersService {
    constructor(private readonly prisma: PrismaService) { }

    async list(userId: string) {
        const orders = await this.prisma.order.findMany({
            where: { userId },
            include: {
                items: {
                    include: {
                        product: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        return orders.map((order) => this.toOrderResponse(order));
    }

    async checkout(userId: string) {
        return this.prisma.$transaction(async (tx) => {
            const cart = await tx.cart.findUnique({
                where: { userId },
                include: {
                    items: {
                        include: {
                            product: true,
                        },
                    },
                },
            });

            if (!cart || cart.items.length === 0) {
                throw new BadRequestException('Cart is empty.');
            }

            for (const item of cart.items) {
                if (item.quantity > item.product.stock) {
                    throw new BadRequestException(
                        `Insufficient stock for ${item.product.model}.`,
                    );
                }
            }

            const totalUSD = Number(
                cart.items
                    .reduce(
                        (acc, item) =>
                            acc + Number(item.product.priceUSD.toString()) * item.quantity,
                        0,
                    )
                    .toFixed(2),
            );

            const order = await tx.order.create({
                data: {
                    userId,
                    totalUSD,
                    items: {
                        create: cart.items.map((item) => ({
                            productId: item.productId,
                            quantity: item.quantity,
                            unitPriceUSD: item.product.priceUSD,
                        })),
                    },
                },
                include: {
                    items: {
                        include: {
                            product: true,
                        },
                    },
                },
            });

            for (const item of cart.items) {
                await tx.product.update({
                    where: { id: item.productId },
                    data: {
                        stock: { decrement: item.quantity },
                    },
                });
            }

            await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

            return this.toOrderResponse(order);
        });
    }

    async findOne(userId: string, orderId: string) {
        const order = await this.prisma.order.findFirst({
            where: {
                id: orderId,
                userId,
            },
            include: {
                items: {
                    include: {
                        product: true,
                    },
                },
            },
        });

        if (!order) {
            throw new NotFoundException('Order not found.');
        }

        return this.toOrderResponse(order);
    }

    private toOrderResponse(order: {
        id: string;
        status: string;
        createdAt: Date;
        totalUSD: { toString(): string };
        items: Array<{
            productId: string;
            quantity: number;
            unitPriceUSD: { toString(): string };
            product: {
                slug: string;
                brand: string;
                model: string;
            };
        }>;
    }) {
        return {
            id: order.id,
            status: order.status,
            createdAt: order.createdAt.toISOString(),
            totalUSD: Number(order.totalUSD.toString()),
            items: order.items.map((item) => ({
                productId: item.productId,
                slug: item.product.slug,
                brand: item.product.brand,
                model: item.product.model,
                quantity: item.quantity,
                unitPriceUSD: Number(item.unitPriceUSD.toString()),
                lineTotalUSD: Number(
                    (Number(item.unitPriceUSD.toString()) * item.quantity).toFixed(2),
                ),
            })),
        };
    }
}

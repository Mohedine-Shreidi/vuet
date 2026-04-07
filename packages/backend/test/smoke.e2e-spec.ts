import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaClient } from '@prisma/client';
import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import { HttpExceptionFilter } from './../src/common/filters/http-exception.filter';
import { ResponseInterceptor } from './../src/common/interceptors/response.interceptor';

process.env.DATABASE_URL ??=
    'postgresql://postgres:postgres@localhost:5432/cpustore';
process.env.JWT_SECRET ??= 'change-this-secret';

describe('API Smoke (e2e)', () => {
    let app: INestApplication<App>;
    const prisma = new PrismaClient();

    const testProductSlug = 'smoke-test-cpu';
    const testEmail = `smoke-${Date.now()}@example.com`;
    const testPassword = 'Password123!';

    let token = '';
    let userId = '';
    let productId = '';
    let orderId = '';

    beforeAll(async () => {
        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [AppModule],
        }).compile();

        app = moduleFixture.createNestApplication();
        app.setGlobalPrefix('api');
        app.useGlobalPipes(
            new ValidationPipe({
                whitelist: true,
                transform: true,
                forbidNonWhitelisted: true,
            }),
        );
        app.useGlobalInterceptors(new ResponseInterceptor());
        app.useGlobalFilters(new HttpExceptionFilter());
        await app.init();

        const product = await prisma.product.upsert({
            where: { slug: testProductSlug },
            update: {
                stock: 100,
            },
            create: {
                slug: testProductSlug,
                brand: 'AMD',
                model: 'Ryzen 5 7500F',
                socket: 'AM5',
                cores: 6,
                threads: 12,
                baseClockGHz: 3.7,
                boostClockGHz: 5.0,
                tdpWatts: 65,
                benchmarkScore: 25250,
                priceUSD: '179.00',
                stock: 100,
                category: 'Budget',
            },
        });

        productId = product.id;
    });

    it('registers and logs in', async () => {
        const registerResponse = await request(app.getHttpServer())
            .post('/api/auth/register')
            .send({
                fullName: 'Smoke Test User',
                email: testEmail,
                password: testPassword,
            })
            .expect(201);

        expect(registerResponse.body.success).toBe(true);
        expect(registerResponse.body.data.user.email).toBe(testEmail);

        const loginResponse = await request(app.getHttpServer())
            .post('/api/auth/login')
            .send({
                email: testEmail,
                password: testPassword,
            })
            .expect(201);

        expect(loginResponse.body.success).toBe(true);
        token = loginResponse.body.data.accessToken;
        userId = loginResponse.body.data.user.id;
        expect(token).toBeTruthy();
    });

    it('adds cart item and performs checkout', async () => {
        const addCartResponse = await request(app.getHttpServer())
            .post('/api/cart/items')
            .set('Authorization', `Bearer ${token}`)
            .send({
                productId,
                quantity: 2,
            })
            .expect(201);

        expect(addCartResponse.body.success).toBe(true);
        expect(addCartResponse.body.data.itemCount).toBe(2);
        expect(addCartResponse.body.data.totalUSD).toBe(358);

        const checkoutResponse = await request(app.getHttpServer())
            .post('/api/orders/checkout')
            .set('Authorization', `Bearer ${token}`)
            .expect(201);

        expect(checkoutResponse.body.success).toBe(true);
        expect(checkoutResponse.body.data.totalUSD).toBe(358);
        expect(checkoutResponse.body.data.items).toHaveLength(1);

        orderId = checkoutResponse.body.data.id;
        expect(orderId).toBeTruthy();
    });

    it('returns order history and order details', async () => {
        const ordersResponse = await request(app.getHttpServer())
            .get('/api/orders')
            .set('Authorization', `Bearer ${token}`)
            .expect(200);

        expect(ordersResponse.body.success).toBe(true);
        expect(Array.isArray(ordersResponse.body.data)).toBe(true);
        expect(ordersResponse.body.data.length).toBeGreaterThan(0);
        expect(ordersResponse.body.data[0].id).toBe(orderId);

        const detailResponse = await request(app.getHttpServer())
            .get(`/api/orders/${orderId}`)
            .set('Authorization', `Bearer ${token}`)
            .expect(200);

        expect(detailResponse.body.success).toBe(true);
        expect(detailResponse.body.data.id).toBe(orderId);
        expect(detailResponse.body.data.items[0].productId).toBe(productId);
    });

    afterAll(async () => {
        if (userId) {
            await prisma.user.deleteMany({ where: { id: userId } });
        }

        if (productId) {
            await prisma.product.updateMany({
                where: { id: productId },
                data: { stock: 100 },
            });
        }

        await app.close();
        await prisma.$disconnect();
    });
});

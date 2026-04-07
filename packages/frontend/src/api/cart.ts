import { http, type ApiSuccess } from '../lib/http';
import type { CartResponse } from '../types/domain';

export const cartApi = {
    async get(): Promise<CartResponse> {
        const response = await http.get<ApiSuccess<CartResponse>>('/cart');
        return response.data.data;
    },

    async addItem(productId: string, quantity = 1): Promise<CartResponse> {
        const response = await http.post<ApiSuccess<CartResponse>>('/cart/items', {
            productId,
            quantity,
        });
        return response.data.data;
    },

    async updateItem(productId: string, quantity: number): Promise<CartResponse> {
        const response = await http.patch<ApiSuccess<CartResponse>>(
            `/cart/items/${productId}`,
            { quantity },
        );
        return response.data.data;
    },

    async removeItem(productId: string): Promise<CartResponse> {
        const response = await http.delete<ApiSuccess<CartResponse>>(
            `/cart/items/${productId}`,
        );
        return response.data.data;
    },
};

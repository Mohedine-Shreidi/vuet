import { http, type ApiSuccess } from '../lib/http';
import type { OrderSummary } from '../types/domain';

export const ordersApi = {
    async list(): Promise<OrderSummary[]> {
        const response = await http.get<ApiSuccess<OrderSummary[]>>('/orders');
        return response.data.data;
    },

    async checkout(): Promise<OrderSummary> {
        const response = await http.post<ApiSuccess<OrderSummary>>('/orders/checkout');
        return response.data.data;
    },

    async byId(orderId: string): Promise<OrderSummary> {
        const response = await http.get<ApiSuccess<OrderSummary>>(`/orders/${orderId}`);
        return response.data.data;
    },
};

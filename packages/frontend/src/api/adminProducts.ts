import { http, type ApiSuccess } from '../lib/http';
import type {
    Product,
    ProductCreatePayload,
    ProductListQuery,
    ProductListResponse,
    ProductUpdatePayload,
} from '../types/domain';

interface DeleteProductResponse {
    id: string;
    deleted: true;
}

export const adminProductsApi = {
    async list(query: ProductListQuery): Promise<ProductListResponse> {
        const response = await http.get<ApiSuccess<ProductListResponse>>('/admin/products', {
            params: query,
        });
        return response.data.data;
    },

    async create(payload: ProductCreatePayload): Promise<Product> {
        const response = await http.post<ApiSuccess<Product>>('/admin/products', payload);
        return response.data.data;
    },

    async update(id: string, payload: ProductUpdatePayload): Promise<Product> {
        const response = await http.patch<ApiSuccess<Product>>(`/admin/products/${id}`, payload);
        return response.data.data;
    },

    async remove(id: string): Promise<DeleteProductResponse> {
        const response = await http.delete<ApiSuccess<DeleteProductResponse>>(
            `/admin/products/${id}`,
        );
        return response.data.data;
    },
};

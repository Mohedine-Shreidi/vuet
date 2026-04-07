import { http, type ApiSuccess } from '../lib/http';
import type {
    Product,
    ProductListQuery,
    ProductListResponse,
} from '../types/domain';

export const productsApi = {
    async list(query: ProductListQuery): Promise<ProductListResponse> {
        const response = await http.get<ApiSuccess<ProductListResponse>>('/products', {
            params: query,
        });
        return response.data.data;
    },

    async bySlug(slug: string): Promise<Product> {
        const response = await http.get<ApiSuccess<Product>>(`/products/${slug}`);
        return response.data.data;
    },
};

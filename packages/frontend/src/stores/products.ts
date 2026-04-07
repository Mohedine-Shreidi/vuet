import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import { productsApi } from '../api/products';
import { getApiErrorMessage } from '../lib/http';
import type { Product, ProductListQuery } from '../types/domain';

const defaultQuery: ProductListQuery = {
    page: 1,
    limit: 9,
    sort: 'score-desc',
};

export const useProductsStore = defineStore('products', () => {
    const items = ref<Product[]>([]);
    const selectedProduct = ref<Product | null>(null);
    const listLoading = ref(false);
    const detailLoading = ref(false);
    const error = ref('');

    const page = ref(1);
    const total = ref(0);
    const totalPages = ref(1);
    const query = ref<ProductListQuery>({ ...defaultQuery });

    const filters = computed(() => ({
        search: query.value.search ?? '',
        brand: query.value.brand ?? '',
        category: query.value.category ?? '',
        sort: query.value.sort ?? 'score-desc',
    }));

    const fetchProducts = async (patch?: ProductListQuery) => {
        listLoading.value = true;
        error.value = '';

        query.value = {
            ...query.value,
            ...patch,
        };

        try {
            const response = await productsApi.list(query.value);
            items.value = response.items;
            page.value = response.page;
            total.value = response.total;
            totalPages.value = response.totalPages;
        } catch (err) {
            error.value = getApiErrorMessage(err);
            items.value = [];
        } finally {
            listLoading.value = false;
        }
    };

    const fetchBySlug = async (slug: string) => {
        detailLoading.value = true;
        error.value = '';
        selectedProduct.value = null;

        try {
            selectedProduct.value = await productsApi.bySlug(slug);
        } catch (err) {
            error.value = getApiErrorMessage(err);
        } finally {
            detailLoading.value = false;
        }
    };

    return {
        items,
        selectedProduct,
        listLoading,
        detailLoading,
        error,
        page,
        total,
        totalPages,
        query,
        filters,
        fetchProducts,
        fetchBySlug,
    };
});

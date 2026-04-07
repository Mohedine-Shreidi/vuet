import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { cartApi } from '../api/cart';
import { getApiErrorMessage } from '../lib/http';
import type { CartResponse } from '../types/domain';

const emptyCart: CartResponse = {
    id: null,
    items: [],
    itemCount: 0,
    totalUSD: 0,
};

export const useCartStore = defineStore('cart', () => {
    const cart = ref<CartResponse>({ ...emptyCart });
    const loading = ref(false);
    const mutating = ref(false);
    const error = ref('');

    const items = computed(() => cart.value.items);
    const totalUSD = computed(() => cart.value.totalUSD);
    const itemCount = computed(() => cart.value.itemCount);

    const fetchCart = async () => {
        loading.value = true;
        error.value = '';
        try {
            cart.value = await cartApi.get();
        } catch (err) {
            error.value = getApiErrorMessage(err);
            cart.value = { ...emptyCart };
        } finally {
            loading.value = false;
        }
    };

    const addItem = async (productId: string, quantity = 1) => {
        mutating.value = true;
        error.value = '';
        try {
            cart.value = await cartApi.addItem(productId, quantity);
            return true;
        } catch (err) {
            error.value = getApiErrorMessage(err);
            return false;
        } finally {
            mutating.value = false;
        }
    };

    const updateQuantity = async (productId: string, quantity: number) => {
        mutating.value = true;
        error.value = '';
        try {
            cart.value = await cartApi.updateItem(productId, quantity);
            return true;
        } catch (err) {
            error.value = getApiErrorMessage(err);
            return false;
        } finally {
            mutating.value = false;
        }
    };

    const removeItem = async (productId: string) => {
        mutating.value = true;
        error.value = '';
        try {
            cart.value = await cartApi.removeItem(productId);
            return true;
        } catch (err) {
            error.value = getApiErrorMessage(err);
            return false;
        } finally {
            mutating.value = false;
        }
    };

    return {
        cart,
        loading,
        mutating,
        error,
        items,
        totalUSD,
        itemCount,
        fetchCart,
        addItem,
        updateQuantity,
        removeItem,
    };
});

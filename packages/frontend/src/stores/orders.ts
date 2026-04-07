import { defineStore } from 'pinia';
import { ref } from 'vue';
import { ordersApi } from '../api/orders';
import { getApiErrorMessage } from '../lib/http';
import type { OrderSummary } from '../types/domain';

export const useOrdersStore = defineStore('orders', () => {
    const currentOrder = ref<OrderSummary | null>(null);
    const history = ref<OrderSummary[]>([]);
    const loading = ref(false);
    const error = ref('');

    const fetchHistory = async () => {
        loading.value = true;
        error.value = '';
        try {
            history.value = await ordersApi.list();
            return history.value;
        } catch (err) {
            error.value = getApiErrorMessage(err);
            history.value = [];
            return [];
        } finally {
            loading.value = false;
        }
    };

    const checkout = async () => {
        loading.value = true;
        error.value = '';
        try {
            currentOrder.value = await ordersApi.checkout();
            return currentOrder.value;
        } catch (err) {
            error.value = getApiErrorMessage(err);
            return null;
        } finally {
            loading.value = false;
        }
    };

    const fetchOrder = async (orderId: string) => {
        loading.value = true;
        error.value = '';
        try {
            currentOrder.value = await ordersApi.byId(orderId);
            return currentOrder.value;
        } catch (err) {
            error.value = getApiErrorMessage(err);
            currentOrder.value = null;
            return null;
        } finally {
            loading.value = false;
        }
    };

    return {
        currentOrder,
        history,
        loading,
        error,
        fetchHistory,
        checkout,
        fetchOrder,
    };
});

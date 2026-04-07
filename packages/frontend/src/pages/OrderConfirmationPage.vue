<script setup lang="ts">
import { onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { useOrdersStore } from '../stores/orders';

const route = useRoute();
const authStore = useAuthStore();
const ordersStore = useOrdersStore();

onMounted(() => {
  if (!authStore.isAuthenticated) {
    return;
  }

  const orderId = String(route.params.orderId ?? '');
  if (orderId) {
    void ordersStore.fetchOrder(orderId);
  }
});
</script>

<template>
  <section v-if="!authStore.isAuthenticated" class="surface p-8">
    <h2 class="text-2xl font-bold">Login required</h2>
    <p class="mt-2 text-slate-600">Please login to view order confirmation.</p>
    <RouterLink to="/login" class="mt-4 inline-flex rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white">
      Go to login
    </RouterLink>
  </section>

  <section v-else class="space-y-5">
    <div class="surface p-6">
      <h2 class="text-3xl font-black tracking-tight">Order Confirmation</h2>
      <p class="mt-2 text-sm text-slate-600">Your order summary is below.</p>
    </div>

    <section v-if="ordersStore.loading" class="surface p-6 text-slate-600">
      Loading order details...
    </section>

    <section v-else-if="ordersStore.currentOrder" class="space-y-3">
      <div class="surface p-5">
        <p class="text-sm text-slate-600">Order ID</p>
        <p class="text-lg font-bold text-slate-900">{{ ordersStore.currentOrder.id }}</p>
        <p class="mt-1 text-sm text-slate-600">Status: {{ ordersStore.currentOrder.status }}</p>
      </div>

      <article
        v-for="item in ordersStore.currentOrder.items"
        :key="item.productId"
        class="surface flex items-center justify-between gap-3 p-4"
      >
        <div>
          <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">{{ item.brand }}</p>
          <h3 class="text-base font-bold text-slate-900">{{ item.model }}</h3>
          <p class="text-sm text-slate-600">Qty: {{ item.quantity }} x ${{ item.unitPriceUSD.toFixed(2) }}</p>
        </div>
        <p class="text-lg font-black text-slate-900">${{ item.lineTotalUSD.toFixed(2) }}</p>
      </article>

      <div class="surface flex items-center justify-between p-5">
        <p class="text-lg font-semibold text-slate-700">Total paid</p>
        <p class="text-2xl font-black text-slate-900">${{ ordersStore.currentOrder.totalUSD.toFixed(2) }}</p>
      </div>
    </section>

    <section v-else class="surface p-6 text-slate-600">
      {{ ordersStore.error || 'Order could not be found.' }}
    </section>
  </section>
</template>

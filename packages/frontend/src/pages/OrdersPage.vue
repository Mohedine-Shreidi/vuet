<script setup lang="ts">
import { onMounted } from 'vue';
import { useAuthStore } from '../stores/auth';
import { useOrdersStore } from '../stores/orders';

const authStore = useAuthStore();
const ordersStore = useOrdersStore();

onMounted(() => {
  if (!authStore.isAuthenticated) {
    return;
  }

  void ordersStore.fetchHistory();
});
</script>

<template>
  <section v-if="!authStore.isAuthenticated" class="surface p-8">
    <h2 class="text-2xl font-bold">Login required</h2>
    <p class="mt-2 text-slate-600">Please login to access your orders.</p>
    <RouterLink to="/login" class="mt-4 inline-flex rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white">
      Go to login
    </RouterLink>
  </section>

  <section v-else class="space-y-5">
    <div class="surface p-6">
      <h2 class="text-3xl font-black tracking-tight">Order History</h2>
      <p class="mt-2 text-sm text-slate-600">View all your recent CPU orders.</p>
    </div>

    <section v-if="ordersStore.loading" class="surface p-6 text-slate-600">
      Loading orders...
    </section>

    <p v-else-if="ordersStore.error" class="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-700">
      {{ ordersStore.error }}
    </p>

    <section v-else-if="ordersStore.history.length" class="space-y-3">
      <article
        v-for="order in ordersStore.history"
        :key="order.id"
        class="surface p-5"
      >
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">Order {{ order.id }}</p>
            <p class="text-sm text-slate-600">{{ new Date(order.createdAt).toLocaleString() }}</p>
          </div>
          <div class="text-right">
            <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">Status</p>
            <p class="text-sm font-semibold text-slate-800">{{ order.status }}</p>
          </div>
        </div>

        <div class="mt-3 flex items-center justify-between">
          <p class="text-sm text-slate-600">{{ order.items.length }} item(s)</p>
          <p class="text-lg font-black text-slate-900">${{ order.totalUSD.toFixed(2) }}</p>
        </div>

        <RouterLink
          :to="`/orders/${order.id}`"
          class="mt-3 inline-flex rounded-full border border-slate-300 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-slate-700"
        >
          View details
        </RouterLink>
      </article>
    </section>

    <section v-else class="surface p-6 text-slate-600">
      You have no orders yet.
    </section>
  </section>
</template>

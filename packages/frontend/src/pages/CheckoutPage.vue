<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { useCartStore } from '../stores/cart';
import { useOrdersStore } from '../stores/orders';

const router = useRouter();
const authStore = useAuthStore();
const cartStore = useCartStore();
const ordersStore = useOrdersStore();

const canCheckout = computed(
  () => authStore.isAuthenticated && cartStore.items.length > 0,
);

onMounted(() => {
  if (authStore.isAuthenticated) {
    void cartStore.fetchCart();
  }
});

const placeOrder = async () => {
  const order = await ordersStore.checkout();
  if (!order) {
    return;
  }

  await cartStore.fetchCart();
  await router.push(`/orders/${order.id}`);
};
</script>

<template>
  <section v-if="!authStore.isAuthenticated" class="surface p-8">
    <h2 class="text-2xl font-bold">Login required</h2>
    <p class="mt-2 text-slate-600">Please login before checking out.</p>
    <RouterLink to="/login" class="mt-4 inline-flex rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white">
      Go to login
    </RouterLink>
  </section>

  <section v-else class="space-y-5">
    <div class="surface p-6">
      <h2 class="text-3xl font-black tracking-tight">Checkout</h2>
      <p class="mt-2 text-sm text-slate-600">Review your order and place it.</p>
    </div>

    <section v-if="cartStore.loading" class="surface p-6 text-slate-600">
      Loading cart...
    </section>

    <section v-else-if="!canCheckout" class="surface p-6 text-slate-600">
      Your cart is empty. Add products from catalog before checkout.
    </section>

    <section v-else class="space-y-3">
      <article
        v-for="item in cartStore.items"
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

      <div class="surface flex flex-wrap items-center justify-between gap-4 p-5">
        <p class="text-lg font-semibold text-slate-700">Total</p>
        <p class="text-2xl font-black text-slate-900">${{ cartStore.totalUSD.toFixed(2) }}</p>
      </div>

      <p v-if="ordersStore.error" class="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-700">
        {{ ordersStore.error }}
      </p>

      <button
        type="button"
        class="rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
        :disabled="ordersStore.loading"
        @click="placeOrder"
      >
        {{ ordersStore.loading ? 'Placing order...' : 'Place order' }}
      </button>
    </section>
  </section>
</template>

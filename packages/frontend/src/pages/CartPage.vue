<script setup lang="ts">
import { onMounted } from 'vue';
import { useAuthStore } from '../stores/auth';
import { useCartStore } from '../stores/cart';

const authStore = useAuthStore();
const cartStore = useCartStore();

onMounted(() => {
  if (!authStore.isAuthenticated) {
    return;
  }

  void cartStore.fetchCart();
});

const increase = async (productId: string, quantity: number, stock: number) => {
  if (quantity >= stock) {
    return;
  }
  await cartStore.updateQuantity(productId, quantity + 1);
};

const decrease = async (productId: string, quantity: number) => {
  if (quantity <= 1) {
    return;
  }
  await cartStore.updateQuantity(productId, quantity - 1);
};

const remove = async (productId: string) => {
  await cartStore.removeItem(productId);
};
</script>

<template>
  <section v-if="!authStore.isAuthenticated" class="surface p-8">
    <h2 class="text-2xl font-bold">Login required</h2>
    <p class="mt-2 text-slate-600">Please log in to view and manage your cart.</p>
    <RouterLink to="/login" class="mt-4 inline-flex rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white">
      Go to login
    </RouterLink>
  </section>

  <section v-else class="space-y-5">
    <div class="surface p-6">
      <h2 class="text-3xl font-black tracking-tight">Your Cart</h2>
      <p class="mt-2 text-sm text-slate-600">
        {{ cartStore.itemCount }} item(s) | Total: ${{ cartStore.totalUSD.toFixed(2) }}
      </p>
    </div>

    <p v-if="cartStore.error" class="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-700">
      {{ cartStore.error }}
    </p>

    <section v-if="cartStore.loading" class="surface p-6 text-slate-600">
      Loading your cart...
    </section>

    <section v-else-if="cartStore.items.length" class="space-y-3">
      <article
        v-for="item in cartStore.items"
        :key="item.productId"
        class="surface flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">{{ item.brand }}</p>
          <h3 class="text-lg font-bold text-slate-900">{{ item.model }}</h3>
          <p class="text-sm text-slate-600">Unit: ${{ item.unitPriceUSD.toFixed(2) }} | Stock: {{ item.stock }}</p>
        </div>

        <div class="flex items-center gap-2">
          <button
            type="button"
            class="rounded-lg border border-slate-300 px-3 py-1 text-sm font-semibold text-slate-700"
            :disabled="cartStore.mutating || item.quantity <= 1"
            @click="decrease(item.productId, item.quantity)"
          >
            -
          </button>
          <span class="min-w-8 text-center font-semibold">{{ item.quantity }}</span>
          <button
            type="button"
            class="rounded-lg border border-slate-300 px-3 py-1 text-sm font-semibold text-slate-700"
            :disabled="cartStore.mutating || item.quantity >= item.stock"
            @click="increase(item.productId, item.quantity, item.stock)"
          >
            +
          </button>
          <button
            type="button"
            class="ml-3 rounded-lg border border-rose-300 px-3 py-1 text-sm font-semibold text-rose-700"
            :disabled="cartStore.mutating"
            @click="remove(item.productId)"
          >
            Remove
          </button>
        </div>

        <p class="text-lg font-black text-slate-900">${{ item.lineTotalUSD.toFixed(2) }}</p>
      </article>

      <div class="surface flex flex-wrap items-center justify-between gap-3 p-5">
        <p class="text-sm text-slate-600">Your cart is ready for checkout.</p>
        <div class="flex items-center gap-3">
          <p class="text-xl font-black text-slate-900">Total: ${{ cartStore.totalUSD.toFixed(2) }}</p>
          <RouterLink
            to="/checkout"
            class="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
          >
            Go to checkout
          </RouterLink>
        </div>
      </div>
    </section>

    <section v-else class="surface p-6 text-slate-600">
      Your cart is empty. Explore the catalog and add a CPU.
    </section>
  </section>
</template>

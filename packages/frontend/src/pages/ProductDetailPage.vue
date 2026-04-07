<script setup lang="ts">
import { computed, onMounted, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useProductsStore } from '../stores/products';
import { useAuthStore } from '../stores/auth';
import { useCartStore } from '../stores/cart';

const route = useRoute();
const productsStore = useProductsStore();
const authStore = useAuthStore();
const cartStore = useCartStore();

const slug = computed(() => String(route.params.slug ?? ''));

const load = async () => {
  if (!slug.value) {
    return;
  }
  await productsStore.fetchBySlug(slug.value);
};

const addToCart = async () => {
  if (!productsStore.selectedProduct) {
    return;
  }

  await cartStore.addItem(productsStore.selectedProduct.id, 1);
};

onMounted(() => {
  void load();
});

watch(slug, () => {
  void load();
});
</script>

<template>
  <section v-if="productsStore.detailLoading" class="surface p-8 text-slate-600">
    Loading product details...
  </section>

  <section
    v-else-if="productsStore.selectedProduct"
    class="surface space-y-6 p-8"
  >
    <div>
      <p class="inline-flex rounded-full border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700">
        {{ productsStore.selectedProduct.brand }} | {{ productsStore.selectedProduct.category }}
      </p>
      <h2 class="mt-3 text-3xl font-black tracking-tight text-slate-900">
        {{ productsStore.selectedProduct.model }}
      </h2>
      <p class="mt-1 text-slate-600">
        Socket {{ productsStore.selectedProduct.socket }} | Score {{ productsStore.selectedProduct.benchmarkScore }}
      </p>
    </div>

    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <article class="rounded-xl border border-slate-200 p-4">
        <p class="text-xs text-slate-500">Cores / Threads</p>
        <p class="text-lg font-bold text-slate-900">
          {{ productsStore.selectedProduct.cores }}C / {{ productsStore.selectedProduct.threads }}T
        </p>
      </article>
      <article class="rounded-xl border border-slate-200 p-4">
        <p class="text-xs text-slate-500">Boost Clock</p>
        <p class="text-lg font-bold text-slate-900">
          {{ productsStore.selectedProduct.boostClockGHz.toFixed(1) }} GHz
        </p>
      </article>
      <article class="rounded-xl border border-slate-200 p-4">
        <p class="text-xs text-slate-500">TDP</p>
        <p class="text-lg font-bold text-slate-900">{{ productsStore.selectedProduct.tdpWatts }}W</p>
      </article>
      <article class="rounded-xl border border-slate-200 p-4">
        <p class="text-xs text-slate-500">Stock</p>
        <p class="text-lg font-bold text-slate-900">{{ productsStore.selectedProduct.stock }}</p>
      </article>
    </div>

    <div class="flex flex-wrap items-center gap-3">
      <p class="text-2xl font-black text-slate-900">${{ productsStore.selectedProduct.priceUSD.toFixed(2) }}</p>
      <button
        v-if="authStore.isAuthenticated"
        type="button"
        class="rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white"
        @click="addToCart"
      >
        {{ cartStore.mutating ? 'Adding...' : 'Add to cart' }}
      </button>
      <RouterLink
        v-else
        to="/login"
        class="rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white"
      >
        Login to add cart
      </RouterLink>
      <RouterLink
        to="/catalog"
        class="rounded-full border border-slate-300 px-5 py-2 text-sm font-semibold text-slate-700"
      >
        Back to catalog
      </RouterLink>
      <RouterLink
        v-if="authStore.isAuthenticated"
        to="/cart"
        class="rounded-full border border-slate-300 px-5 py-2 text-sm font-semibold text-slate-700"
      >
        Open cart
      </RouterLink>
    </div>

    <p v-if="cartStore.error" class="rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-sm text-rose-700">
      {{ cartStore.error }}
    </p>
  </section>

  <section v-else class="surface p-8">
    <h2 class="text-2xl font-bold">Product not found</h2>
    <p class="mt-2 text-slate-600">{{ productsStore.error || 'This CPU may have been removed.' }}</p>
    <RouterLink to="/catalog" class="mt-4 inline-flex text-sm font-semibold text-slate-900 underline underline-offset-4">
      Return to catalog
    </RouterLink>
  </section>
</template>

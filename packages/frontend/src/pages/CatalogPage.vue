<script setup lang="ts">
import { onMounted, reactive } from 'vue';
import { useProductsStore } from '../stores/products';

const productsStore = useProductsStore();

const form = reactive({
  search: productsStore.query.search ?? '',
  brand: productsStore.query.brand ?? '',
  category: productsStore.query.category ?? '',
  sort: productsStore.query.sort ?? 'score-desc',
});

const applyFilters = async () => {
  await productsStore.fetchProducts({
    search: form.search || undefined,
    brand: form.brand || undefined,
    category: form.category || undefined,
    sort: form.sort,
    page: 1,
  });
};

const clearFilters = async () => {
  form.search = '';
  form.brand = '';
  form.category = '';
  form.sort = 'score-desc';
  await applyFilters();
};

const nextPage = async () => {
  if (productsStore.page >= productsStore.totalPages) {
    return;
  }
  await productsStore.fetchProducts({ page: productsStore.page + 1 });
};

const previousPage = async () => {
  if (productsStore.page <= 1) {
    return;
  }
  await productsStore.fetchProducts({ page: productsStore.page - 1 });
};

onMounted(() => {
  void productsStore.fetchProducts();
});
</script>

<template>
  <section class="surface p-6">
    <h2 class="text-3xl font-black tracking-tight">CPU Catalog</h2>
    <p class="mt-2 text-slate-600">Filter by brand, category, and performance profile.</p>

    <form class="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-5" @submit.prevent="applyFilters">
      <input
        v-model="form.search"
        placeholder="Search model"
        class="rounded-xl border border-slate-300 px-3 py-2 text-sm"
      />
      <select v-model="form.brand" class="rounded-xl border border-slate-300 px-3 py-2 text-sm">
        <option value="">All brands</option>
        <option value="Intel">Intel</option>
        <option value="AMD">AMD</option>
      </select>
      <select v-model="form.category" class="rounded-xl border border-slate-300 px-3 py-2 text-sm">
        <option value="">All categories</option>
        <option value="Gaming">Gaming</option>
        <option value="Creator">Creator</option>
        <option value="Workstation">Workstation</option>
        <option value="Budget">Budget</option>
      </select>
      <select v-model="form.sort" class="rounded-xl border border-slate-300 px-3 py-2 text-sm">
        <option value="score-desc">Benchmark score</option>
        <option value="price-asc">Price low to high</option>
        <option value="price-desc">Price high to low</option>
      </select>
      <div class="flex gap-2">
        <button
          type="submit"
          class="w-full rounded-xl bg-slate-900 px-3 py-2 text-sm font-semibold text-white"
        >
          Apply
        </button>
        <button
          type="button"
          class="rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700"
          @click="clearFilters"
        >
          Reset
        </button>
      </div>
    </form>
  </section>

  <section class="mt-6 space-y-4">
    <p v-if="productsStore.error" class="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-700">
      {{ productsStore.error }}
    </p>

    <p class="text-sm text-slate-600">
      Showing page {{ productsStore.page }} of {{ productsStore.totalPages }}
      ({{ productsStore.total }} total)
    </p>

    <div v-if="productsStore.listLoading" class="surface p-6 text-slate-600">
      Loading products...
    </div>

    <div v-else-if="productsStore.items.length" class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      <article
        v-for="product in productsStore.items"
        :key="product.id"
        class="surface p-5 transition hover:-translate-y-0.5 hover:shadow-md"
      >
        <p class="inline-flex rounded-full border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700">
          {{ product.brand }} | {{ product.socket }}
        </p>
        <h3 class="mt-3 text-lg font-bold text-slate-900">{{ product.model }}</h3>
        <p class="mt-1 text-sm text-slate-600">
          {{ product.cores }}C / {{ product.threads }}T | Score {{ product.benchmarkScore }}
        </p>

        <div class="mt-4 flex items-center justify-between">
          <p class="text-xl font-black text-slate-900">${{ product.priceUSD.toFixed(2) }}</p>
          <p class="text-xs font-semibold text-slate-600">Stock: {{ product.stock }}</p>
        </div>

        <RouterLink
          :to="`/catalog/${product.slug}`"
          class="mt-4 inline-flex rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-white"
        >
          View Details
        </RouterLink>
      </article>
    </div>

    <div v-else class="surface p-6 text-slate-600">
      No products found with current filters.
    </div>

    <div class="flex items-center justify-end gap-2">
      <button
        type="button"
        class="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-40"
        :disabled="productsStore.page <= 1 || productsStore.listLoading"
        @click="previousPage"
      >
        Previous
      </button>
      <button
        type="button"
        class="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-40"
        :disabled="productsStore.page >= productsStore.totalPages || productsStore.listLoading"
        @click="nextPage"
      >
        Next
      </button>
    </div>
  </section>
</template>

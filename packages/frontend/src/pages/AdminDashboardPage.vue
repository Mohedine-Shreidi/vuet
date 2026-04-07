<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { adminProductsApi } from '../api/adminProducts';
import { getApiErrorMessage } from '../lib/http';
import { useAuthStore } from '../stores/auth';
import type { Product, ProductCreatePayload, ProductUpdatePayload } from '../types/domain';

const authStore = useAuthStore();

const products = ref<Product[]>([]);
const loading = ref(false);
const saving = ref(false);
const error = ref('');
const notice = ref('');

const page = ref(1);
const total = ref(0);
const totalPages = ref(1);

const query = reactive({
  search: '',
});

const editingId = ref<string | null>(null);
const form = reactive({
  slug: '',
  brand: 'AMD',
  model: '',
  socket: 'AM5',
  cores: 6,
  threads: 12,
  baseClockGHz: 3.8,
  boostClockGHz: 5.0,
  tdpWatts: 65,
  benchmarkScore: 25000,
  priceUSD: 199,
  stock: 20,
  category: 'Budget',
});

const resetForm = () => {
  editingId.value = null;
  form.slug = '';
  form.brand = 'AMD';
  form.model = '';
  form.socket = 'AM5';
  form.cores = 6;
  form.threads = 12;
  form.baseClockGHz = 3.8;
  form.boostClockGHz = 5.0;
  form.tdpWatts = 65;
  form.benchmarkScore = 25000;
  form.priceUSD = 199;
  form.stock = 20;
  form.category = 'Budget';
};

const loadProducts = async (targetPage = 1) => {
  if (!authStore.isAdmin) {
    return;
  }

  loading.value = true;
  error.value = '';

  try {
    const response = await adminProductsApi.list({
      page: targetPage,
      limit: 12,
      search: query.search || undefined,
      sort: 'score-desc',
    });

    products.value = response.items;
    page.value = response.page;
    total.value = response.total;
    totalPages.value = response.totalPages;
  } catch (err) {
    error.value = getApiErrorMessage(err);
  } finally {
    loading.value = false;
  }
};

const toCreatePayload = (): ProductCreatePayload => ({
  slug: form.slug || undefined,
  brand: form.brand,
  model: form.model,
  socket: form.socket,
  cores: form.cores,
  threads: form.threads,
  baseClockGHz: form.baseClockGHz,
  boostClockGHz: form.boostClockGHz,
  tdpWatts: form.tdpWatts,
  benchmarkScore: form.benchmarkScore,
  priceUSD: form.priceUSD,
  stock: form.stock,
  category: form.category,
});

const submit = async () => {
  if (!authStore.isAdmin) {
    return;
  }

  saving.value = true;
  error.value = '';
  notice.value = '';

  const payload = toCreatePayload();

  try {
    if (editingId.value) {
      const updatePayload: ProductUpdatePayload = payload;
      await adminProductsApi.update(editingId.value, updatePayload);
      notice.value = 'Product updated.';
    } else {
      await adminProductsApi.create(payload);
      notice.value = 'Product created.';
    }

    resetForm();
    await loadProducts(page.value);
  } catch (err) {
    error.value = getApiErrorMessage(err);
  } finally {
    saving.value = false;
  }
};

const editProduct = (product: Product) => {
  editingId.value = product.id;
  form.slug = product.slug;
  form.brand = product.brand;
  form.model = product.model;
  form.socket = product.socket;
  form.cores = product.cores;
  form.threads = product.threads;
  form.baseClockGHz = product.baseClockGHz;
  form.boostClockGHz = product.boostClockGHz;
  form.tdpWatts = product.tdpWatts;
  form.benchmarkScore = product.benchmarkScore;
  form.priceUSD = product.priceUSD;
  form.stock = product.stock;
  form.category = product.category;
};

const removeProduct = async (product: Product) => {
  if (!authStore.isAdmin) {
    return;
  }

  const ok = window.confirm(`Delete ${product.model}? This cannot be undone.`);
  if (!ok) {
    return;
  }

  error.value = '';
  notice.value = '';

  try {
    await adminProductsApi.remove(product.id);
    notice.value = 'Product deleted.';
    await loadProducts(page.value);
  } catch (err) {
    error.value = getApiErrorMessage(err);
  }
};

onMounted(() => {
  void authStore.hydrateUser().then(() => {
    void loadProducts();
  });
});
</script>

<template>
  <section v-if="!authStore.isAdmin" class="surface p-8">
    <h2 class="text-2xl font-bold">Admin access only</h2>
    <p class="mt-2 text-sm text-slate-600">
      Your account does not have admin permissions. Ask an administrator to add your email to the admin allowlist.
    </p>
  </section>

  <section v-else class="space-y-6">
    <div class="surface p-6">
      <h2 class="text-3xl font-black tracking-tight">Admin Dashboard</h2>
      <p class="mt-2 text-sm text-slate-600">
        Manage product inventory, pricing, and technical specs.
      </p>
    </div>

    <p v-if="error" class="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-700">
      {{ error }}
    </p>

    <p v-if="notice" class="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
      {{ notice }}
    </p>

    <div class="grid gap-6 xl:grid-cols-[420px_1fr]">
      <form class="surface space-y-4 p-6" @submit.prevent="submit">
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-bold text-slate-900">
            {{ editingId ? 'Edit Product' : 'Create Product' }}
          </h3>
          <button
            type="button"
            class="rounded-full border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700"
            @click="resetForm"
          >
            Clear
          </button>
        </div>

        <label class="block text-sm font-medium text-slate-700">
          Slug (optional)
          <input v-model="form.slug" class="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2" />
        </label>

        <div class="grid gap-3 sm:grid-cols-2">
          <label class="block text-sm font-medium text-slate-700">
            Brand
            <select v-model="form.brand" class="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2">
              <option value="AMD">AMD</option>
              <option value="Intel">Intel</option>
            </select>
          </label>
          <label class="block text-sm font-medium text-slate-700">
            Category
            <select v-model="form.category" class="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2">
              <option value="Budget">Budget</option>
              <option value="Gaming">Gaming</option>
              <option value="Creator">Creator</option>
              <option value="Workstation">Workstation</option>
            </select>
          </label>
        </div>

        <label class="block text-sm font-medium text-slate-700">
          Model
          <input v-model="form.model" class="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2" required />
        </label>

        <label class="block text-sm font-medium text-slate-700">
          Socket
          <input v-model="form.socket" class="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2" required />
        </label>

        <div class="grid grid-cols-2 gap-3">
          <label class="block text-sm font-medium text-slate-700">
            Cores
            <input v-model.number="form.cores" type="number" min="1" class="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2" required />
          </label>
          <label class="block text-sm font-medium text-slate-700">
            Threads
            <input v-model.number="form.threads" type="number" min="1" class="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2" required />
          </label>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <label class="block text-sm font-medium text-slate-700">
            Base GHz
            <input v-model.number="form.baseClockGHz" type="number" step="0.1" min="0.1" class="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2" required />
          </label>
          <label class="block text-sm font-medium text-slate-700">
            Boost GHz
            <input v-model.number="form.boostClockGHz" type="number" step="0.1" min="0.1" class="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2" required />
          </label>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <label class="block text-sm font-medium text-slate-700">
            TDP (W)
            <input v-model.number="form.tdpWatts" type="number" min="1" class="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2" required />
          </label>
          <label class="block text-sm font-medium text-slate-700">
            Benchmark
            <input v-model.number="form.benchmarkScore" type="number" min="1" class="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2" required />
          </label>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <label class="block text-sm font-medium text-slate-700">
            Price USD
            <input v-model.number="form.priceUSD" type="number" step="0.01" min="1" class="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2" required />
          </label>
          <label class="block text-sm font-medium text-slate-700">
            Stock
            <input v-model.number="form.stock" type="number" min="0" class="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2" required />
          </label>
        </div>

        <button
          type="submit"
          class="w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white disabled:opacity-50"
          :disabled="saving"
        >
          {{ saving ? 'Saving...' : editingId ? 'Update product' : 'Create product' }}
        </button>
      </form>

      <section class="space-y-4">
        <div class="surface p-4">
          <form class="flex gap-2" @submit.prevent="loadProducts(1)">
            <input
              v-model="query.search"
              placeholder="Search by model or slug"
              class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <button class="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white" type="submit">
              Search
            </button>
          </form>
          <p class="mt-2 text-xs text-slate-500">{{ total }} products total</p>
        </div>

        <section v-if="loading" class="surface p-6 text-slate-600">
          Loading products...
        </section>

        <div v-else-if="products.length" class="space-y-3">
          <article
            v-for="product in products"
            :key="product.id"
            class="surface p-4"
          >
            <div class="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {{ product.brand }} | {{ product.category }} | {{ product.socket }}
                </p>
                <h4 class="mt-1 text-lg font-bold text-slate-900">{{ product.model }}</h4>
                <p class="mt-1 text-sm text-slate-600">
                  {{ product.cores }}C / {{ product.threads }}T | Score {{ product.benchmarkScore }}
                </p>
              </div>
              <div class="text-right">
                <p class="text-lg font-black text-slate-900">${{ product.priceUSD.toFixed(2) }}</p>
                <p class="text-xs font-semibold text-slate-500">Stock {{ product.stock }}</p>
              </div>
            </div>

            <div class="mt-3 flex gap-2">
              <button
                type="button"
                class="rounded-full border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700"
                @click="editProduct(product)"
              >
                Edit
              </button>
              <button
                type="button"
                class="rounded-full border border-rose-300 px-3 py-1 text-xs font-semibold text-rose-700"
                @click="removeProduct(product)"
              >
                Delete
              </button>
            </div>
          </article>

          <div class="flex justify-end gap-2">
            <button
              type="button"
              class="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-40"
              :disabled="page <= 1"
              @click="loadProducts(page - 1)"
            >
              Previous
            </button>
            <button
              type="button"
              class="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-40"
              :disabled="page >= totalPages"
              @click="loadProducts(page + 1)"
            >
              Next
            </button>
          </div>
        </div>

        <section v-else class="surface p-6 text-slate-600">
          No products found.
        </section>
      </section>
    </div>
  </section>
</template>

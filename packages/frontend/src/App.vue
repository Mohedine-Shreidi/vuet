<script setup lang="ts">
import { onMounted } from 'vue';
import { useAuthStore } from './stores/auth';

const authStore = useAuthStore();

onMounted(() => {
  void authStore.hydrateUser();
});
</script>

<template>
  <div class="min-h-screen bg-slate-50 text-slate-900">
    <header class="border-b border-slate-200 bg-white">
      <nav class="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <RouterLink to="/" class="text-xl font-black tracking-tight">CoreForge</RouterLink>
        <ul class="flex items-center gap-5 text-sm font-medium text-slate-700">
          <li><RouterLink to="/">Home</RouterLink></li>
          <li><RouterLink to="/catalog">Catalog</RouterLink></li>
          <li v-if="authStore.isAuthenticated"><RouterLink to="/cart">Cart</RouterLink></li>
          <li v-if="authStore.isAuthenticated"><RouterLink to="/orders">Orders</RouterLink></li>
          <li v-if="authStore.isAdmin"><RouterLink to="/admin">Admin</RouterLink></li>
          <li v-if="authStore.user" class="text-slate-500">{{ authStore.user.fullName }}</li>
          <li v-if="!authStore.isAuthenticated"><RouterLink to="/login">Login</RouterLink></li>
          <li v-else>
            <button
              type="button"
              class="rounded-full border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700"
              @click="authStore.logout"
            >
              Logout
            </button>
          </li>
        </ul>
      </nav>
    </header>

    <main class="mx-auto max-w-6xl px-6 py-10">
      <RouterView />
    </main>
  </div>
</template>

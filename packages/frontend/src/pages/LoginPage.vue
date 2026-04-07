<script setup lang="ts">
import { reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';

const authStore = useAuthStore();
const router = useRouter();
const route = useRoute();

const mode = ref<'login' | 'register'>('login');

const form = reactive({
  fullName: '',
  email: '',
  password: '',
});

const submit = async () => {
  let ok = false;

  if (mode.value === 'login') {
    ok = await authStore.login(form.email, form.password);
  } else {
    ok = await authStore.register(form.fullName, form.email, form.password);
  }

  if (ok) {
    const redirect = route.query.redirect;
    const target = typeof redirect === 'string' ? redirect : '/catalog';
    await router.push(target);
  }
};

const switchMode = (nextMode: 'login' | 'register') => {
  mode.value = nextMode;
  authStore.error = '';
};
</script>

<template>
  <section class="mx-auto max-w-xl surface p-8">
    <div class="flex items-center justify-between">
      <h2 class="text-2xl font-black tracking-tight">
        {{ mode === 'login' ? 'Login' : 'Create account' }}
      </h2>
      <div class="inline-flex rounded-full border border-slate-300 p-1 text-xs font-semibold">
        <button
          type="button"
          class="rounded-full px-3 py-1"
          :class="mode === 'login' ? 'bg-slate-900 text-white' : 'text-slate-700'"
          @click="switchMode('login')"
        >
          Login
        </button>
        <button
          type="button"
          class="rounded-full px-3 py-1"
          :class="mode === 'register' ? 'bg-slate-900 text-white' : 'text-slate-700'"
          @click="switchMode('register')"
        >
          Register
        </button>
      </div>
    </div>

    <p class="mt-2 text-sm text-slate-600">
      {{ mode === 'login' ? 'Access your account to continue checkout.' : 'Create a customer account for cart and orders.' }}
    </p>

    <form class="mt-6 space-y-4" @submit.prevent="submit">
      <label v-if="mode === 'register'" class="block text-sm font-medium text-slate-700">
        Full name
        <input
          v-model="form.fullName"
          type="text"
          class="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2"
          required
        />
      </label>

      <label class="block text-sm font-medium text-slate-700">
        Email
        <input
          v-model="form.email"
          type="email"
          class="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2"
          required
        />
      </label>

      <label class="block text-sm font-medium text-slate-700">
        Password
        <input
          v-model="form.password"
          type="password"
          minlength="8"
          class="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2"
          required
        />
      </label>

      <p v-if="authStore.error" class="rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-sm text-rose-700">
        {{ authStore.error }}
      </p>

      <button
        type="submit"
        class="w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white disabled:opacity-50"
        :disabled="authStore.loading"
      >
        {{ authStore.loading ? 'Please wait...' : mode === 'login' ? 'Login' : 'Create account' }}
      </button>
    </form>
  </section>
</template>

import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import { authApi } from '../api/auth';
import { getApiErrorMessage } from '../lib/http';
import type { User } from '../types/domain';

const adminEmails = new Set(
    (import.meta.env.VITE_ADMIN_EMAILS ?? '')
        .split(',')
        .map((value: string) => value.trim().toLowerCase())
        .filter(Boolean),
);

export const useAuthStore = defineStore('auth', () => {
    const token = ref<string>(localStorage.getItem('accessToken') ?? '');
    const user = ref<User | null>(null);
    const loading = ref(false);
    const error = ref('');

    const isAuthenticated = computed(() => Boolean(token.value));
    const isAdmin = computed(() => {
        const email = user.value?.email?.toLowerCase();
        if (!email) {
            return false;
        }

        return adminEmails.has(email);
    });

    const setToken = (value: string) => {
        token.value = value;
        if (value) {
            localStorage.setItem('accessToken', value);
            return;
        }
        localStorage.removeItem('accessToken');
    };

    const login = async (email: string, password: string) => {
        loading.value = true;
        error.value = '';

        try {
            const response = await authApi.login({ email, password });
            setToken(response.accessToken);
            user.value = response.user;
            return true;
        } catch (err) {
            error.value = getApiErrorMessage(err);
            return false;
        } finally {
            loading.value = false;
        }
    };

    const register = async (fullName: string, email: string, password: string) => {
        loading.value = true;
        error.value = '';

        try {
            const response = await authApi.register({ fullName, email, password });
            setToken(response.accessToken);
            user.value = response.user;
            return true;
        } catch (err) {
            error.value = getApiErrorMessage(err);
            return false;
        } finally {
            loading.value = false;
        }
    };

    const hydrateUser = async () => {
        if (!token.value || user.value) {
            return;
        }

        loading.value = true;
        try {
            user.value = await authApi.me();
        } catch {
            setToken('');
            user.value = null;
        } finally {
            loading.value = false;
        }
    };

    const logout = () => {
        setToken('');
        user.value = null;
        error.value = '';
    };

    return {
        token,
        user,
        loading,
        error,
        isAuthenticated,
        isAdmin,
        login,
        register,
        hydrateUser,
        logout,
    };
});

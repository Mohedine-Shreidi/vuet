import axios from 'axios';

export interface ApiSuccess<T> {
    success: true;
    data: T;
}

export interface ApiError {
    success: false;
    error: {
        statusCode: number;
        message: string | string[];
        path?: string;
    };
}

export const http = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000/api',
    timeout: 10000,
});

http.interceptors.request.use((config) => {
    const token = localStorage.getItem('accessToken');

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

export const getApiErrorMessage = (error: unknown) => {
    if (axios.isAxiosError(error)) {
        const payload = error.response?.data as ApiError | undefined;
        if (payload?.error?.message) {
            const message = payload.error.message;
            if (Array.isArray(message)) {
                return message.join(', ');
            }
            return message;
        }
        return error.message || 'Request failed.';
    }

    if (error instanceof Error) {
        return error.message;
    }

    return 'Something went wrong.';
};

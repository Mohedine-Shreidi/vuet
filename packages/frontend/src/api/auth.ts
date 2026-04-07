import { http, type ApiSuccess } from '../lib/http';
import type { AuthResponse, User } from '../types/domain';

interface LoginPayload {
    email: string;
    password: string;
}

interface RegisterPayload {
    fullName: string;
    email: string;
    password: string;
}

export const authApi = {
    async login(payload: LoginPayload): Promise<AuthResponse> {
        const response = await http.post<ApiSuccess<AuthResponse>>('/auth/login', payload);
        return response.data.data;
    },

    async register(payload: RegisterPayload): Promise<AuthResponse> {
        const response = await http.post<ApiSuccess<AuthResponse>>('/auth/register', payload);
        return response.data.data;
    },

    async me(): Promise<User> {
        const response = await http.get<ApiSuccess<User>>('/auth/me');
        return response.data.data;
    },
};

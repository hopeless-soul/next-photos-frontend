import { api } from './axios';

export interface LoginPayload {
    email: string;
    password: string;
}

export interface RegisterPayload {
    email: string;
    username: string;
    password: string;
}

export interface AuthResponse {
    access_token: string;
    user: {
        id: string;
        email: string;
        username: string;
        roles: string[];
    };
}

export const authApi = {
    login: (data: LoginPayload) => api.post<AuthResponse>('/auth/login', data),
    register: (data: RegisterPayload) => api.post<AuthResponse>('/users', data),
    // me: () => api.get<AuthResponse['user']>('/auth/profile'),
    me: () => api.get<AuthResponse['user']>('/users/me'),
};

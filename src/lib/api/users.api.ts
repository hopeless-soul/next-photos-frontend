import { api } from './axios';

export interface User {
    id: number;
    email: string;
    username: string;
    roles: string[];
    isActive: boolean;
    createdAt: string;
    avatarUrl: string | null;
    bio: string | null;
}

export interface QueryUserParams {
    id?: number;
    email?: string;
    username?: string;
    from?: string;
    to?: string;
}

export const usersApi = {
    getAll: (params?: QueryUserParams) => api.get<User[]>('/users', { params }).then(r => r.data),
    update: (id: number, data: any) => api.patch<User>(`/users/${id}`, data).then(r => r.data),
    remove: (id: number) => api.delete(`/users/${id}`),
    restore: (id: number) => api.patch<User>(`/users/${id}/restore`).then(r => r.data),
    getPublicProfile: (username: string) => api.get<User>(`/users/public/${username}`).then(r => r.data),
    getMe: () => api.get<User>('/users/me').then(r => r.data),
    updateMe: (data: any) => api.patch<User>('/users/me', data).then(r => r.data),
};

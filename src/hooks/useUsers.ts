'use client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { usersApi, QueryUserParams } from '@/lib/api/users.api';
import { useAuthStore } from '@/store/auth.store';

export const useMe = () => {
    const { token } = useAuthStore();
    return useQuery({
        queryKey: ['me'],
        queryFn: () => usersApi.getMe(),
        enabled: !!token,
        staleTime: 60_000,
    });
};

export const useUsers = (params?: QueryUserParams) =>
    useQuery({
        queryKey: ['users', params],
        queryFn: () => usersApi.getAll(params),
    });

export const useUpdateUser = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id, data }: { id: number; data: any }) => usersApi.update(id, data),
        onSuccess: () => qc.invalidateQueries({ queryKey: ['users'] }),
    });
};

export const useDeleteUser = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: usersApi.remove,
        onSuccess: () => qc.invalidateQueries({ queryKey: ['users'] }),
    });
};
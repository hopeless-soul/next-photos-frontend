'use client';
import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { authApi } from '@/lib/api/auth.api';
import { usersApi } from '@/lib/api/users.api';
import { useAuthStore } from '@/store/auth.store';
import { LoginFormData, RegisterFormData } from '@/lib/validators/auth.schema';

export const useLogin = () => {
    const { setAuth } = useAuthStore();
    const router = useRouter();

    return useMutation({
        mutationFn: (data: LoginFormData) => authApi.login(data).then(r => r.data),
        onSuccess: async (data) => {
            const token = data.access_token;
            const user = await usersApi.getMe(token);
            setAuth(user, token);
            router.push(user.roles?.includes('admin') ? '/admin' : '/feed');
        },
    });
};

export const useRegister = () => {
    const { setAuth } = useAuthStore();
    const router = useRouter();

    return useMutation({
        mutationFn: async (data: RegisterFormData) => {
            await authApi.register(data);
            return authApi.login({
                email: data.email,
                password: data.password,
            }).then(r => r.data);
        },
        onSuccess: async (data) => {
            const token = data.access_token;
            const user = await usersApi.getMe(token);
            setAuth(user, token);
            router.push('/feed');
        },
    });
};

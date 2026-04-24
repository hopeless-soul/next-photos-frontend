'use client';
import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { jwtDecode } from 'jwt-decode';
import { authApi } from '@/lib/api/auth.api';
import { useAuthStore } from '@/store/auth.store';
import { LoginFormData, RegisterFormData } from '@/lib/validators/auth.schema';

interface JwtPayload {
    sub: string;
    email: string;
    username: string;
    roles: string[];
}

export const useLogin = () => {
    const { setAuth } = useAuthStore();
    const router = useRouter();

    return useMutation({
        mutationFn: (data: LoginFormData) => authApi.login(data).then(r => r.data),
        onSuccess: (data) => {
            const token = data.access_token;
            const payload = jwtDecode<JwtPayload>(token);

            setAuth(
                {
                    id: payload.sub,
                    email: payload.email,
                    username: payload.username,
                    roles: payload.roles,
                },
                token,
            );

            router.push(payload.roles?.includes('admin') ? '/admin' : '/feed');
        },
    });
};

export const useRegister = () => {
    const { setAuth } = useAuthStore();
    const router = useRouter();

    return useMutation({
        mutationFn: async (data: RegisterFormData) => {
            await authApi.register(data);                         // POST /users — no token returned
            return authApi.login({                                // POST /auth/login — get token
                email: data.email,
                password: data.password,
            }).then(r => r.data);
        },
        onSuccess: (data) => {
            const token = data.access_token;
            const payload = jwtDecode<JwtPayload>(token);

            setAuth(
                {
                    id: payload.sub,
                    email: payload.email,
                    username: payload.username,
                    roles: payload.roles,
                },
                token,
            );

            router.push('/feed');
        },
    });
};

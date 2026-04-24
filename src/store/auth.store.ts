import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User } from '@/lib/api/users.api';

interface AuthStore {
    user: User | null;
    token: string | null;
    setAuth: (user: User, token: string) => void;
    setUser: (user: User) => void;
    clearAuth: () => void;
    isAdmin: () => boolean;
    isLoggedIn: () => boolean;
}

export const useAuthStore = create<AuthStore>()(
    persist(
        (set, get) => ({
            user: null,
            token: null,
            setAuth: (user, token) => set({ user, token }),
            setUser: (user) => set({ user }),
            clearAuth: () => set({ user: null, token: null }),
            isAdmin: () => get().user?.roles?.includes('admin') ?? false,
            isLoggedIn: () => !!get().token,
        }),
        { name: 'auth' },
    ),
);
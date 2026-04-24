import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
    id: string;
    email: string;
    username: string;
    roles: string[];
    avatarUrl?: string;
    lastSeen: string | null;
}

interface AuthStore {
    user: User | null;
    token: string | null;
    setAuth: (user: User, token: string) => void;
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
            clearAuth: () => set({ user: null, token: null }),
            isAdmin: () => get().user?.roles?.includes('admin') ?? false,
            isLoggedIn: () => !!get().token,
        }),
        { name: 'auth' },
    ),
);
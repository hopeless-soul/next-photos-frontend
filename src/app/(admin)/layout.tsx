'use client';
import { Box } from '@mui/material';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import Navbar from '@/components/layout/navbar';
import AdminSidebar from '@/components/admin/AdminSidebar';

// auth guard + sidebar + navbar
export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const [mounted, setMounted] = useState(false);
    const { isLoggedIn, user } = useAuthStore();
    const router = useRouter();

    useEffect(() => { setMounted(true); }, []);

    useEffect(() => {
        if (mounted && (!isLoggedIn() || !user?.roles?.includes('admin'))) {
            router.replace('/feed');
        }
    }, [mounted, isLoggedIn, user, router]);

    if (!mounted) return null;
    if (!isLoggedIn() || !user?.roles?.includes('admin')) return null;

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <Navbar />
            <Box sx={{ display: 'flex', flex: 1 }}>
                <AdminSidebar />
                <Box sx={{ flex: 1, p: 3, overflow: 'auto' }}>
                    {children}
                </Box>
            </Box>
        </Box>
    );
}
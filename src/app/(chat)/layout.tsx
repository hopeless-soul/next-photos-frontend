'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import { useAuthStore } from '@/store/auth.store';
import ChatSidebar from '@/components/chat/ChatSidebar';

export default function ChatLayout({ children }: { children: React.ReactNode }) {
    const [mounted, setMounted] = useState(false);
    const { isLoggedIn } = useAuthStore();
    const router = useRouter();

    useEffect(() => { setMounted(true); }, []);

    useEffect(() => {
        if (mounted && !isLoggedIn()) router.replace('/login');
    }, [mounted, isLoggedIn, router]);

    if (!mounted) return null;
    if (!isLoggedIn()) return null;

    return (
        <Box sx={{ display: 'flex', height: '100vh', overflow: 'hidden', bgcolor: 'background.default' }}>
            <ChatSidebar />
            <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                {children}
            </Box>
        </Box>
    );
}

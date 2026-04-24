'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import { useAuthStore } from '@/store/auth.store';
import { useChatStore } from '@/store/chat.store';
import { disconnectSocket } from '@/lib/socket/socket';
import ChatSidebar from '@/components/chat/sidebar/ChatSidebar';
import SocketProvider from '@/components/SocketProvider';

export default function ChatLayout({ children }: { children: React.ReactNode }) {
    const [mounted, setMounted] = useState(false);
    const { isLoggedIn } = useAuthStore();
    const router = useRouter();

    useEffect(() => { setMounted(true); }, []);

    useEffect(() => {
        if (mounted && !isLoggedIn()) router.replace('/login');
    }, [mounted, isLoggedIn, router]);

    useEffect(() => {
        return () => {
            disconnectSocket();
            useChatStore.getState().resetChat();
        };
    }, []);

    if (!mounted) return null;
    if (!isLoggedIn()) return null;

    return (
        <Box sx={{ display: 'flex', height: '100vh', overflow: 'hidden', bgcolor: 'background.default' }}>
            <SocketProvider />
            <ChatSidebar />
            <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                {children}
            </Box>
        </Box>
    );
}

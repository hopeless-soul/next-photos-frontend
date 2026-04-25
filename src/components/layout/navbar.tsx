// src/components/layout/navbar.tsx
'use client';
import {
    AppBar, Toolbar, Typography, Button, Box,
    Avatar, Menu, MenuItem, Divider, IconButton, ListItemIcon,
} from '@mui/material';
import {
    PersonOutlined, AdminPanelSettingsOutlined,
    SettingsOutlined, LogoutOutlined,
    SecurityOutlined, SearchOutlined,
} from '@mui/icons-material';
import { useState, useEffect } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { useQueryClient } from '@tanstack/react-query';
import { useMe } from '@/hooks/useUsers';

export default function Navbar() {
    const [mounted, setMounted] = useState(false);
    const { user, isLoggedIn, clearAuth } = useAuthStore();
    const { data: me } = useMe();
    const router = useRouter();
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const close = () => setAnchorEl(null);

    useEffect(() => { setMounted(true); }, []);

    const qc = useQueryClient();

    const handleLogout = () => {
        clearAuth();
        qc.clear();
        close();
        router.push('/');
    };

    const logoOnly = (
        <AppBar position="static" color="transparent" elevation={0} sx={{ borderBottom: '1px solid', borderColor: 'divider' }}>
            <Toolbar sx={{ justifyContent: 'space-between' }}>
                <Typography variant="h6" component={NextLink} href="/" fontWeight={700} sx={{ textDecoration: 'none', color: 'text.primary' }}>
                    Photos
                </Typography>
            </Toolbar>
        </AppBar>
    );

    if (!mounted) return logoOnly;

    const logoHref = isLoggedIn() ? '/feed' : '/';

    return (
        <AppBar position="static" color="transparent" elevation={0} sx={{ borderBottom: '1px solid', borderColor: 'divider' }}>
            <Toolbar sx={{ justifyContent: 'space-between' }}>
                <Typography variant="h6" component={NextLink} href={logoHref} fontWeight={700} sx={{ textDecoration: 'none', color: 'text.primary' }}>
                    Photos
                </Typography>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {isLoggedIn() ? (
                        <>
                            {/* <IconButton component={NextLink} href="/search" size="small" aria-label="Search users">
                                <SearchOutlined fontSize="small" />
                            </IconButton> */}
                            <IconButton onClick={(e) => setAnchorEl(e.currentTarget)} size="small">
                                <Avatar
                                    src={me?.avatarUrl ?? undefined}
                                    sx={{ width: 32, height: 32, bgcolor: 'primary.main', fontSize: 14 }}
                                >
                                    {user?.username?.[0].toUpperCase()}
                                </Avatar>
                            </IconButton>

                            <Menu
                                anchorEl={anchorEl}
                                open={Boolean(anchorEl)}
                                onClose={close}
                                transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                                anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                                slotProps={{ paper: { sx: { minWidth: 220 } } }}
                            >
                                <MenuItem disabled sx={{ opacity: '1 !important' }}>
                                    <Box>
                                        <Typography variant="body2" fontWeight={600}>{user?.username}</Typography>
                                        <Typography variant="caption" color="text.secondary">{user?.email}</Typography>
                                    </Box>
                                </MenuItem>
                                <Divider />
                                <MenuItem component={NextLink} href="/profile" onClick={close}>
                                    <ListItemIcon><PersonOutlined fontSize="small" /></ListItemIcon>
                                    Profile
                                </MenuItem>
                                {user?.roles?.includes('admin') && (
                                    <MenuItem component={NextLink} href="/admin" onClick={close}>
                                        <ListItemIcon><AdminPanelSettingsOutlined fontSize="small" /></ListItemIcon>
                                        Admin
                                    </MenuItem>
                                )}
                                <Divider />
                                <MenuItem component={NextLink} href="/settings" onClick={close}>
                                    <ListItemIcon><SettingsOutlined fontSize="small" /></ListItemIcon>
                                    Settings
                                </MenuItem>
                                <MenuItem component={NextLink} href="/privacy" onClick={close}>
                                    <ListItemIcon><SecurityOutlined fontSize="small" /></ListItemIcon>
                                    Privacy
                                </MenuItem>
                                <Divider />
                                <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
                                    <ListItemIcon><LogoutOutlined fontSize="small" sx={{ color: 'error.main' }} /></ListItemIcon>
                                    Logout
                                </MenuItem>
                            </Menu>
                        </>
                    ) : (
                        <>
                            <Button component={NextLink} href="/login" variant="text" color="inherit" size="small">
                                Sign in
                            </Button>
                            <Button component={NextLink} href="/register" variant="outlined" color="inherit" size="small">
                                Register
                            </Button>
                        </>
                    )}
                </Box>
            </Toolbar>
        </AppBar>
    );
}

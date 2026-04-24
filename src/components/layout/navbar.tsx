// src/components/layout/navbar.tsx
'use client';
import {
    AppBar, Toolbar, Typography, Button, Box,
    Avatar, Menu, MenuItem, Divider, IconButton, ListItemIcon,
    Autocomplete, TextField, CircularProgress,
} from '@mui/material';
import {
    PersonOutlined, AdminPanelSettingsOutlined,
    SettingsOutlined, LogoutOutlined,
    SecurityOutlined,
} from '@mui/icons-material';
import { useState, useEffect, useRef, useCallback } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { useQueryClient } from '@tanstack/react-query';
import { useMe } from '@/hooks/useUsers';
import { usersApi, type User } from '@/lib/api/users.api';

export default function Navbar() {
    const [mounted, setMounted] = useState(false);
    const { user, isLoggedIn, clearAuth } = useAuthStore();
    const { data: me } = useMe();
    const router = useRouter();
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const close = () => setAnchorEl(null);

    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState<User[]>([]);
    const [searching, setSearching] = useState(false);
    const searchDebounce = useRef<ReturnType<typeof setTimeout> | null>(null);

    const runSearch = useCallback((q: string) => {
        if (searchDebounce.current) clearTimeout(searchDebounce.current);
        if (q.length < 2) { setSearchResults([]); return; }
        searchDebounce.current = setTimeout(async () => {
            setSearching(true);
            try { setSearchResults(await usersApi.search(q)); }
            catch { setSearchResults([]); }
            finally { setSearching(false); }
        }, 300);
    }, []);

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

    // ✅ only computed after mount — client only
    const logoHref = isLoggedIn() ? '/feed' : '/';

    return (
        <AppBar position="static" color="transparent" elevation={0} sx={{ borderBottom: '1px solid', borderColor: 'divider' }}>
            <Toolbar sx={{ justifyContent: 'space-between' }}>
                <Typography variant="h6" component={NextLink} href={logoHref} fontWeight={700} sx={{ textDecoration: 'none', color: 'text.primary' }}>
                    Photos
                </Typography>

                {isLoggedIn() && (
                    <Autocomplete
                        options={searchResults}
                        loading={searching}
                        inputValue={searchQuery}
                        value={null}
                        onInputChange={(_, v) => { setSearchQuery(v); runSearch(v); }}
                        onChange={(_, u) => {
                            if (u) { router.push(`/u/${u.username}`); setSearchQuery(''); setSearchResults([]); }
                        }}
                        getOptionLabel={(u) => u.username}
                        isOptionEqualToValue={(a, b) => a.id === b.id}
                        filterOptions={(x) => x}
                        noOptionsText={searchQuery.length < 2 ? 'Type to search' : 'No users found'}
                        sx={{ width: 200 }}
                        size="small"
                        renderOption={(props, u) => (
                            <Box component="li" {...props} sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                                <Avatar sx={{ width: 22, height: 22, fontSize: '0.6rem' }}>{u.username.slice(0, 2).toUpperCase()}</Avatar>
                                <Typography variant="body2">{u.username}</Typography>
                            </Box>
                        )}
                        renderInput={(params) => (
                            <TextField
                                {...params}
                                placeholder="Find user..."
                                size="small"
                                slotProps={{
                                    input: {
                                        ...params.InputProps,
                                        endAdornment: (
                                            <>
                                                {searching && <CircularProgress size={14} />}
                                                {params.InputProps.endAdornment}
                                            </>
                                        ),
                                    },
                                }}
                            />
                        )}
                    />
                )}

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {isLoggedIn() ? (
                        <>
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
'use client';
import { useState, useCallback, useRef, Suspense } from 'react';
import {
    Box, Typography, Avatar, TextField, InputAdornment,
    List, ListItemButton, ListItemAvatar, ListItemText,
    CircularProgress, Skeleton, Divider,
} from '@mui/material';
import { SearchOutlined } from '@mui/icons-material';
import { useRouter, useSearchParams } from 'next/navigation';
import Navbar from '@/components/layout/navbar';
import { usersApi } from '@/lib/api/users.api';
import type { User } from '@/lib/api/users.api';

function UserSkeleton() {
    return (
        <Box sx={{ px: 2, py: 1.5, display: 'flex', alignItems: 'center', gap: 2 }}>
            <Skeleton variant="circular" width={44} height={44} />
            <Box sx={{ flex: 1 }}>
                <Skeleton width={140} height={18} />
                <Skeleton width={80} height={14} sx={{ mt: 0.5 }} />
            </Box>
        </Box>
    );
}

function SearchContent() {
    const router = useRouter();
    const searchParams = useSearchParams();

    const [query, setQuery] = useState(searchParams.get('q') ?? '');
    const [results, setResults] = useState<User[]>([]);
    const [loading, setLoading] = useState(false);
    const [searched, setSearched] = useState(false);
    const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const runSearch = useCallback((q: string) => {
        if (debounceRef.current) clearTimeout(debounceRef.current);
        if (q.length < 2) { setResults([]); setSearched(false); return; }
        debounceRef.current = setTimeout(async () => {
            setLoading(true);
            setSearched(true);
            try { setResults(await usersApi.search(q)); }
            catch { setResults([]); }
            finally { setLoading(false); }
        }, 300);
    }, []);

    function handleChange(value: string) {
        setQuery(value);
        runSearch(value);
    }

    return (
        <Box sx={{ maxWidth: 600, mx: 'auto', width: '100%', px: 2, pt: 6, pb: 6 }}>
            <Typography variant="h6" fontWeight={600} sx={{ mb: 3 }}>
                Search accounts
            </Typography>

            <TextField
                fullWidth
                autoFocus
                placeholder="Search by username…"
                value={query}
                onChange={(e) => handleChange(e.target.value)}
                size="small"
                slotProps={{
                    input: {
                        startAdornment: (
                            <InputAdornment position="start">
                                <SearchOutlined fontSize="small" sx={{ color: 'text.secondary' }} />
                            </InputAdornment>
                        ),
                        endAdornment: loading ? (
                            <InputAdornment position="end">
                                <CircularProgress size={16} />
                            </InputAdornment>
                        ) : null,
                    },
                }}
                sx={{ mb: 2 }}
            />

            {loading && (
                <Box>
                    {[...Array(4)].map((_, i) => <UserSkeleton key={i} />)}
                </Box>
            )}

            {!loading && searched && results.length === 0 && (
                <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', mt: 6 }}>
                    No users found for &ldquo;{query}&rdquo;.
                </Typography>
            )}

            {!loading && !searched && query.length > 0 && query.length < 2 && (
                <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', mt: 6 }}>
                    Type at least 2 characters to search.
                </Typography>
            )}

            {!loading && results.length > 0 && (
                <List disablePadding>
                    {results.map((user, i) => (
                        <Box key={user.id}>
                            {i > 0 && <Divider component="li" />}
                            <ListItemButton
                                onClick={() => router.push(`/profile/u/${user.username}`)}
                                sx={{ borderRadius: 2, py: 1.5 }}
                            >
                                <ListItemAvatar>
                                    <Avatar
                                        src={user.avatarUrl ?? undefined}
                                        sx={{ width: 44, height: 44, bgcolor: 'primary.main', fontWeight: 700 }}
                                    >
                                        {user.username[0].toUpperCase()}
                                    </Avatar>
                                </ListItemAvatar>
                                <ListItemText
                                    primary={
                                        <Typography variant="body1" fontWeight={600}>
                                            {user.username}
                                        </Typography>
                                    }
                                    secondary={
                                        <Typography variant="body2" color="text.secondary">
                                            {user.postCount ?? 0} {user.postCount === 1 ? 'post' : 'posts'}
                                        </Typography>
                                    }
                                />
                            </ListItemButton>
                        </Box>
                    ))}
                </List>
            )}
        </Box>
    );
}

export default function SearchPage() {
    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <Navbar />
            <Suspense fallback={null}>
                <SearchContent />
            </Suspense>
        </Box>
    );
}

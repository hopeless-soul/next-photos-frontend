// src/app/u/[username]/page.tsx
'use client';
import {
    Box, Typography, Avatar, Divider,
    Grid, Card, CardMedia, Tabs, Tab,
    Skeleton, Stack,
    Dialog,
    DialogTitle,
    IconButton,
    DialogContent,
} from '@mui/material';
import { CloseOutlined, GridViewOutlined } from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import Navbar from '@/components/layout/navbar';
import { usersApi } from '@/lib/api/users.api';
import { photosApi } from '@/lib/api/photos.api';
import { format } from 'date-fns';

function ProfileSkeleton() {
    return (
        <Box sx={{ maxWidth: 740, mx: 'auto', px: 2, pt: 6 }}>
            <Box sx={{ display: 'flex', gap: 5, mb: 4 }}>
                <Skeleton variant="circular" width={96} height={96} />
                <Box sx={{ flex: 1 }}>
                    <Skeleton width={200} height={28} />
                    <Skeleton width={140} height={20} sx={{ mt: 1 }} />
                    <Skeleton width={80} height={20} sx={{ mt: 1 }} />
                </Box>
            </Box>
            <Grid container spacing={0.5}>
                {[...Array(6)].map((_, i) => (
                    <Grid size={4} key={i}>
                        <Skeleton variant="rectangular" sx={{ aspectRatio: '1/1', width: '100%' }} />
                    </Grid>
                ))}
            </Grid>
        </Box>
    );
}

function PublicPostDialog({
    photo,
    onClose,
}: {
    photo: any | null;
    onClose: () => void;
}) {
    if (!photo) return null;

    return (
        <Dialog open={!!photo} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle
                sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", pb: 1 }}
            >
                <Typography variant="h6" fontWeight={600}>
                    {photo.title}
                </Typography>

                <IconButton size="small" onClick={onClose}>
                    <CloseOutlined fontSize="small" />
                </IconButton>
            </DialogTitle>

            <DialogContent sx={{ p: 0 }}>
                <Box
                    component="img"
                    src={photo.url}
                    alt={photo.title}
                    sx={{
                        width: "100%",
                        maxHeight: 480,
                        objectFit: "cover",
                        display: "block",
                    }}
                />

                <Box sx={{ px: 3, py: 2 }}>
                    <Typography variant="body1" sx={{ mb: 1 }}>
                        {photo.description}
                    </Typography>

                    <Typography variant="caption" color="text.secondary">
                        Posted on {format(new Date(photo.createdAt), "MMMM d, yyyy")}
                    </Typography>
                </Box>
            </DialogContent>
        </Dialog>
    );
}

export default function PublicProfilePage() {
    const { username } = useParams<{ username: string }>();
    const [tab, setTab] = useState(0);

    const [selectedPhoto, setSelectedPhoto] = useState<any | null>(null);

    const { data: user, isLoading: loadingUser } = useQuery({
        queryKey: ['public-profile', username],
        queryFn: () => usersApi.getPublicProfile(username),
    });

    const { data: photos = [], isLoading: loadingPhotos } = useQuery({
        queryKey: ['public-photos', username],
        queryFn: () => photosApi.getPublicUserPhotos(username),
    });

    if (loadingUser || loadingPhotos) return (
        <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <Navbar />
            <ProfileSkeleton />
        </Box>
    );

    if (!user) return (
        <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <Navbar />
            <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Typography color="text.secondary">User not found.</Typography>
            </Box>
        </Box>
    );

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <Navbar />

            <Box sx={{ maxWidth: 740, mx: 'auto', width: '100%', px: 2, pt: 6, pb: 6 }}>

                {/* ── Header ── */}
                <Box sx={{ display: 'flex', gap: 5, alignItems: 'flex-start', mb: 4 }}>
                    <Avatar sx={{ width: 96, height: 96, bgcolor: 'primary.main', fontSize: 36, fontWeight: 700, flexShrink: 0 }}>
                        {user.username?.[0].toUpperCase()}
                    </Avatar>

                    <Box sx={{ flex: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap', mb: 0.5 }}>
                            <Typography variant="h6" fontWeight={600} lineHeight={1}>
                                {user.username}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                {user.email}
                            </Typography>
                        </Box>

                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                            <b style={{ color: 'inherit' }}>{photos.length}</b> posts
                        </Typography>

                        <Typography variant="caption" color="text.disabled">
                            Joined {format(new Date(user.createdAt), 'MMMM yyyy')}
                        </Typography>
                    </Box>
                </Box>

                <Divider />

                {/* ── Tabs ── */}
                <Tabs value={tab} onChange={(_, v) => setTab(v)} centered sx={{ mb: 1 }}>
                    <Tab
                        icon={<GridViewOutlined fontSize="small" />}
                        iconPosition="start"
                        label="Posts"
                        sx={{ textTransform: 'none', minHeight: 48 }}
                    />
                </Tabs>

                {/* ── Gallery ── */}
                {photos.length === 0 ? (
                    <Box sx={{ py: 10, textAlign: 'center' }}>
                        <Typography variant="body1" color="text.secondary">
                            No posts yet.
                        </Typography>
                    </Box>
                ) : (
                    <Grid container spacing={0.5} sx={{ mt: 1 }}>
                        {photos.map(photo => (
                            <Grid size={4} key={photo.id}>
                                <Box
                                    component="img"
                                    src={photo.url}
                                    alt={photo.title}
                                    onClick={() => setSelectedPhoto(photo)}
                                    sx={{
                                        width: '100%',
                                        aspectRatio: '1/1',
                                        objectFit: 'cover',
                                        display: 'block',
                                        cursor: 'pointer',
                                        '&:hover': { opacity: 0.85, transition: 'opacity .2s' },
                                    }}
                                />
                            </Grid>
                        ))}
                    </Grid>
                )}
            </Box>

            <PublicPostDialog
                photo={selectedPhoto}
                onClose={() => setSelectedPhoto(null)}
            />
        </Box>
    );
}
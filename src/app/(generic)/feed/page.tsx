'use client';
import {
    Box, Typography, Avatar, Card, CardMedia, CardContent,
    CardActions, IconButton, Skeleton, Divider, Tooltip, Stack,
} from '@mui/material';
import {
    FavoriteBorderOutlined, ChatBubbleOutlineOutlined,
    BookmarkBorderOutlined, MoreHorizOutlined,
} from '@mui/icons-material';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { format, formatDistanceToNow } from 'date-fns';
import { useAuthStore } from '@/store/auth.store';
import Navbar from '@/components/layout/navbar';
import { useQuery } from '@tanstack/react-query';
import { photosApi, Photo } from '@/lib/api/photos.api';
import NextLink from 'next/link';
import { Link } from '@mui/material';

function useFeedPhotos() {
    return useQuery({
        queryKey: ['photos', 'feed'],
        queryFn: () => photosApi.getFeed(),
    });
}

function PostSkeleton() {
    return (
        <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, mb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', p: 2, gap: 1.5 }}>
                <Skeleton variant="circular" width={36} height={36} />
                <Box sx={{ flex: 1 }}>
                    <Skeleton width={120} height={16} />
                    <Skeleton width={80} height={12} />
                </Box>
            </Box>
            <Skeleton variant="rectangular" height={400} />
            <CardContent>
                <Skeleton width="60%" />
                <Skeleton width="90%" />
            </CardContent>
        </Card>
    );
}

function PostCard({ photo }: { photo: Photo }) {
    return (
        <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, mb: 2 }}>

            {/* Header */}
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 2, py: 1.5 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Link
                        component={NextLink}
                        href={`/profile/u/${photo.author?.username}`}
                        underline="hover"
                        color="inherit"
                    >
                        <Avatar sx={{ width: 36, height: 36, bgcolor: 'primary.main', fontSize: 14, fontWeight: 700 }}>
                            {photo.author?.username?.[0].toUpperCase()}
                        </Avatar>
                    </Link>
                    <Box>
                        <Typography variant="body2" fontWeight={600} lineHeight={1.2}>
                            {photo.author?.username ?? 'Unknown'}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                            {formatDistanceToNow(new Date(photo.createdAt), { addSuffix: true })}
                        </Typography>
                    </Box>
                </Box>
                <Tooltip title="More options">
                    <IconButton size="small"><MoreHorizOutlined fontSize="small" /></IconButton>
                </Tooltip>
            </Box>

            {/* Image */}
            <CardMedia
                component="img"
                image={photo.url}
                alt={photo.title}
                sx={{ width: '100%', maxHeight: 520, objectFit: 'cover' }}
            />

            {/* Actions */}
            <CardActions sx={{ px: 1.5, py: 0.5, justifyContent: 'space-between' }}>
                <Box>
                    <Tooltip title="Like">
                        <IconButton size="small"><FavoriteBorderOutlined fontSize="small" /></IconButton>
                    </Tooltip>
                    <Tooltip title="Comment">
                        <IconButton size="small"><ChatBubbleOutlineOutlined fontSize="small" /></IconButton>
                    </Tooltip>
                </Box>
                <Tooltip title="Save">
                    <IconButton size="small"><BookmarkBorderOutlined fontSize="small" /></IconButton>
                </Tooltip>
            </CardActions>

            {/* Content */}
            <CardContent sx={{ pt: 0.5, pb: '12px !important' }}>
                <Typography variant="body2" fontWeight={600} gutterBottom>
                    {photo.title}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    {photo.description}
                </Typography>
                <Typography variant="caption" color="text.disabled">
                    {format(new Date(photo.createdAt), 'MMMM d, yyyy')}
                </Typography>
            </CardContent>
        </Card>
    );
}

export default function FeedPage() {
    const [mounted, setMounted] = useState(false);
    const { isLoggedIn } = useAuthStore();
    const router = useRouter();
    const { data: photos = [], isLoading } = useFeedPhotos();

    useEffect(() => { setMounted(true); }, []);

    useEffect(() => {
        if (mounted && !isLoggedIn()) router.replace('/');
    }, [mounted, isLoggedIn, router]);

    if (!mounted) return null;
    if (!isLoggedIn()) return null;

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <Navbar />

            <Box sx={{ maxWidth: 600, mx: 'auto', width: '100%', px: 2, pt: 4, pb: 6 }}>
                <Typography variant="h6" fontWeight={700} sx={{ mb: 3 }}>Feed</Typography>

                <Divider sx={{ mb: 3 }} />

                {isLoading && (
                    <Stack>
                        <PostSkeleton />
                        <PostSkeleton />
                        <PostSkeleton />
                    </Stack>
                )}

                {!isLoading && photos.length === 0 && (
                    <Box sx={{ textAlign: 'center', py: 10 }}>
                        <Typography variant="body1" color="text.secondary">
                            No posts yet — be the first to share!
                        </Typography>
                    </Box>
                )}

                {photos.map((photo) => (
                    <PostCard key={photo.id} photo={photo} />
                ))}
            </Box>
        </Box>
    );
}
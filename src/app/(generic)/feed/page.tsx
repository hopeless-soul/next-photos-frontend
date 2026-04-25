'use client';
import {
    Box, Typography, Card, CardMedia, CardContent,
    CardActions, IconButton, Skeleton, Divider, Tooltip, Stack,
} from '@mui/material';
import {
    FavoriteBorderOutlined, FavoriteOutlined,
    ChatBubbleOutlineOutlined,
    BookmarkBorderOutlined, BookmarkOutlined,
    SendOutlined,
} from '@mui/icons-material';
import { useEffect, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { format, formatDistanceToNow } from 'date-fns';
import { useAuthStore } from '@/store/auth.store';
import Navbar from '@/components/layout/navbar';
import FeedSidenav from '@/components/layout/FeedSidenav';
import { useQuery } from '@tanstack/react-query';
import { photosApi, Photo } from '@/lib/api/photos.api';
import { likesApi } from '@/lib/api/likes.api';
import { bookmarksApi } from '@/lib/api/bookmarks.api';
import NextLink from 'next/link';
import UserAvatar from '@/components/UserAvatar';
import { Link } from '@mui/material';
import PhotoPopup from '@/components/PhotoPopup';
import SendPhotoDialog from '@/components/chat/SendPhotoDialog';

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

function PostCard({ photo, onCommentClick }: { photo: Photo; onCommentClick: (photo: Photo) => void }) {
    const qc = useQueryClient();
    const [liked, setLiked] = useState(photo.hasLiked ?? false);
    const [likeCount, setLikeCount] = useState(photo.likeCount ?? 0);
    const [saved, setSaved] = useState(photo.isSaved ?? false);
    const [sendDialogOpen, setSendDialogOpen] = useState(false);

    // Sync if the photo prop updates (e.g. after query refetch)
    useEffect(() => {
        setLiked(photo.hasLiked ?? false);
        setLikeCount(photo.likeCount ?? 0);
        setSaved(photo.isSaved ?? false);
    }, [photo.hasLiked, photo.likeCount, photo.isSaved]);

    const likeMutation = useMutation({
        mutationFn: (currentlyLiked: boolean) =>
            currentlyLiked ? likesApi.unlike(photo.id) : likesApi.like(photo.id),
        onMutate: (currentlyLiked) => {
            setLiked(!currentlyLiked);
            setLikeCount(prev => currentlyLiked ? prev - 1 : prev + 1);
            return { wasLiked: currentlyLiked };
        },
        onError: (_, __, ctx) => {
            setLiked(ctx!.wasLiked);
            setLikeCount(prev => ctx!.wasLiked ? prev + 1 : prev - 1);
        },
    });

    const bookmarkMutation = useMutation({
        mutationFn: (currentlySaved: boolean) =>
            currentlySaved ? bookmarksApi.unsave(photo.id) : bookmarksApi.save(photo.id),
        onMutate: (currentlySaved) => {
            setSaved(!currentlySaved);
            return { wasSaved: currentlySaved };
        },
        onError: (_, __, ctx) => { setSaved(ctx!.wasSaved); },
        // Keep the bookmarks query in sync so the Bookmarks tab reflects changes made from the feed.
        onSuccess: () => { qc.invalidateQueries({ queryKey: ['bookmarks'] }); },
    });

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
                        <UserAvatar
                            username={photo.author?.username}
                            avatarUrl={photo.author?.avatarUrl}
                            size={36}
                            fontSize={14}
                        />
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
                <Tooltip title="Send to chat">
                    <IconButton size="small" onClick={() => setSendDialogOpen(true)}><SendOutlined fontSize="small" /></IconButton>
                </Tooltip>
                <SendPhotoDialog
                    open={sendDialogOpen}
                    onClose={() => setSendDialogOpen(false)}
                    photoId={photo.id}
                    photoUrl={photo.url}
                    photoTitle={photo.title}
                />
            </Box>

            {/* Image — click opens popup */}
            <CardMedia
                component="img"
                image={photo.url}
                alt={photo.title}
                onClick={() => onCommentClick(photo)}
                sx={{
                    width: '100%',
                    maxHeight: 520,
                    objectFit: 'cover',
                    cursor: 'pointer',
                }}
            />

            {/* Actions */}
            <CardActions sx={{ px: 1.5, py: 0.5, justifyContent: 'space-between' }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Tooltip title={liked ? 'Unlike' : 'Like'}>
                        <IconButton
                            size="small"
                            onClick={() => likeMutation.mutate(liked)}
                            disabled={likeMutation.isPending}
                            sx={{
                                color: liked ? 'error.main' : 'inherit',
                                transition: 'color 0.15s, transform 0.1s',
                                '&:active': { transform: 'scale(0.8)' },
                            }}
                        >
                            {liked
                                ? <FavoriteOutlined fontSize="small" />
                                : <FavoriteBorderOutlined fontSize="small" />
                            }
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Comment">
                        <IconButton size="small" onClick={() => onCommentClick(photo)}>
                            <ChatBubbleOutlineOutlined fontSize="small" />
                        </IconButton>
                    </Tooltip>
                </Box>
                <Tooltip title={saved ? 'Remove bookmark' : 'Bookmark'}>
                    <IconButton
                        size="small"
                        onClick={() => bookmarkMutation.mutate(saved)}
                        disabled={bookmarkMutation.isPending}
                        sx={{
                            color: saved ? 'primary.main' : 'inherit',
                            transition: 'color 0.15s',
                        }}
                    >
                        {saved
                            ? <BookmarkOutlined fontSize="small" />
                            : <BookmarkBorderOutlined fontSize="small" />
                        }
                    </IconButton>
                </Tooltip>
            </CardActions>

            {/* Like count */}
            {likeCount > 0 && (
                <Box sx={{ px: 2, pb: 0.5 }}>
                    <Typography variant="caption" fontWeight={700}>
                        {likeCount.toLocaleString()} like{likeCount !== 1 ? 's' : ''}
                    </Typography>
                </Box>
            )}

            {/* Content */}
            <CardContent sx={{ pt: 0.5, pb: '12px !important' }}>
                <Typography variant="body2" fontWeight={600} gutterBottom>
                    {photo.title}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    {photo.description}
                </Typography>
                <Typography
                    variant="caption"
                    color="text.disabled"
                    sx={{ cursor: 'pointer', '&:hover': { color: 'text.secondary' } }}
                    onClick={() => onCommentClick(photo)}
                >
                    {(photo.comments?.length ?? 0) > 0
                        ? `View all ${photo.comments!.length} comment${photo.comments!.length !== 1 ? 's' : ''}`
                        : format(new Date(photo.createdAt), 'MMMM d, yyyy')
                    }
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
    const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);

    useEffect(() => { setMounted(true); }, []);

    useEffect(() => {
        if (mounted && !isLoggedIn()) router.replace('/');
    }, [mounted, isLoggedIn, router]);

    if (!mounted) return null;
    if (!isLoggedIn()) return null;

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <Navbar />
            <FeedSidenav />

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
                    <PostCard
                        key={photo.id}
                        photo={photo}
                        onCommentClick={setSelectedPhoto}
                    />
                ))}
            </Box>

            <PhotoPopup
                photo={selectedPhoto}
                onClose={() => setSelectedPhoto(null)}
            />
        </Box>
    );
}

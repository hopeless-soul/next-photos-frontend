'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    Box, Typography, Divider, IconButton,
    TextField, Skeleton, Tooltip, Link,
} from '@mui/material';
import {
    FavoriteOutlined, FavoriteBorderOutlined,
    BookmarkOutlined, BookmarkBorderOutlined,
    ArrowBackOutlined, ShareOutlined, SendOutlined,
    DeleteOutlined,
} from '@mui/icons-material';
import { formatDistanceToNow } from 'date-fns';
import NextLink from 'next/link';
import Navbar from '@/components/layout/navbar';
import UserAvatar from '@/components/UserAvatar';
import SendPhotoDialog from '@/components/chat/SendPhotoDialog';
import { photosApi } from '@/lib/api/photos.api';
import { likesApi } from '@/lib/api/likes.api';
import { bookmarksApi } from '@/lib/api/bookmarks.api';
import { commentsApi } from '@/lib/api/comments.api';
import { useAuthStore } from '@/store/auth.store';

export default function PhotoPreviewPage() {
    const { id } = useParams<{ id: string }>();
    const router = useRouter();
    const { user } = useAuthStore();
    const qc = useQueryClient();

    const [liked, setLiked] = useState(false);
    const [likeCount, setLikeCount] = useState(0);
    const [commentBody, setCommentBody] = useState('');
    const [sendOpen, setSendOpen] = useState(false);

    const { data: photo, isLoading } = useQuery({
        queryKey: ['photo-public', id],
        queryFn: () => photosApi.getPublicById(id),
        enabled: !!id,
    });

    // Seed liked/likeCount from photo data once loaded
    useEffect(() => {
        if (photo) {
            setLiked(photo.hasLiked ?? false);
            setLikeCount(photo.likeCount ?? 0);
        }
    }, [photo?.id]); // eslint-disable-line react-hooks/exhaustive-deps

    // Authoritative like count (no auth required)
    const { data: freshLikeCount } = useQuery({
        queryKey: ['likeCount', id],
        queryFn: () => likesApi.getLikeCount(id),
        enabled: !!id,
        staleTime: 30_000,
    });

    useEffect(() => {
        if (freshLikeCount !== undefined) setLikeCount(freshLikeCount);
    }, [freshLikeCount]);

    const { data: bookmarks = [] } = useQuery({
        queryKey: ['bookmarks', user?.id],
        queryFn: bookmarksApi.getAll,
        enabled: !!user,
        staleTime: 60_000,
    });

    const { data: comments = [] } = useQuery({
        queryKey: ['comments', id],
        queryFn: () => commentsApi.getForPhoto(id),
        enabled: !!id,
    });

    const isSavedInCache = !!photo && bookmarks.some((b) => b.id === photo.id);

    const likeMutation = useMutation({
        mutationFn: (currentlyLiked: boolean) =>
            currentlyLiked ? likesApi.unlike(photo!.id) : likesApi.like(photo!.id),
        onMutate: (currentlyLiked) => {
            setLiked(!currentlyLiked);
            setLikeCount((c) => currentlyLiked ? c - 1 : c + 1);
            return { wasLiked: currentlyLiked };
        },
        onError: (_, __, ctx) => {
            setLiked(ctx!.wasLiked);
            setLikeCount((c) => ctx!.wasLiked ? c + 1 : c - 1);
        },
        onSuccess: () => qc.invalidateQueries({ queryKey: ['likeCount', photo!.id] }),
    });

    const bookmarkMutation = useMutation({
        mutationFn: (currentlySaved: boolean) =>
            currentlySaved ? bookmarksApi.unsave(photo!.id) : bookmarksApi.save(photo!.id),
        onSuccess: () => qc.invalidateQueries({ queryKey: ['bookmarks'] }),
    });

    const isSaved = bookmarkMutation.isPending ? !bookmarkMutation.variables : isSavedInCache;

    const addCommentMutation = useMutation({
        mutationFn: (body: string) => commentsApi.add({ photoId: photo!.id, body }),
        onSuccess: () => {
            setCommentBody('');
            qc.invalidateQueries({ queryKey: ['comments', id] });
        },
    });

    const deleteCommentMutation = useMutation({
        mutationFn: (commentId: string) => commentsApi.remove(commentId),
        onSuccess: () => qc.invalidateQueries({ queryKey: ['comments', id] }),
    });

    if (isLoading) {
        return (
            <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
                <Navbar />
                <Box sx={{ display: 'flex', flex: 1, gap: 0, maxWidth: 1100, mx: 'auto', width: '100%', mt: 3, px: 2 }}>
                    <Skeleton variant="rectangular" sx={{ flex: '0 0 58%', aspectRatio: '4/3' }} />
                    <Box sx={{ flex: 1, px: 3, pt: 1 }}>
                        <Skeleton variant="circular" width={40} height={40} />
                        <Skeleton width="60%" height={28} sx={{ mt: 1 }} />
                        <Skeleton width="80%" height={20} sx={{ mt: 1 }} />
                    </Box>
                </Box>
            </Box>
        );
    }

    if (!photo) {
        return (
            <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
                <Navbar />
                <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Typography color="text.secondary">Photo not found.</Typography>
                </Box>
            </Box>
        );
    }

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <Navbar />
            <Box sx={{
                flex: 1,
                maxWidth: 1100,
                mx: 'auto',
                my: { xs: 0, md: 1, lg: 4 },
                width: '100%',
                px: 2,
                pt: 3,
                pb: 6,
                display: 'flex',
                flexDirection: 'row',
                gap: 1,
                alignItems: 'stretch',
            }}>
                <IconButton onClick={() => router.back()} sx={{ mb: 1, alignSelf: 'flex-start' }}>
                    <ArrowBackOutlined />
                </IconButton>
                <Box
                    sx={{
                        display: 'flex',
                        flexDirection: { xs: 'column', md: 'row' },
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: 2,
                        overflow: 'hidden',
                        width: '100%',
                        flex: 1,
                    }}
                >
                    {/* Left: image */}
                    <Box
                        sx={{
                            flex: { xs: 'none', md: '0 0 58%' },
                            bgcolor: '#000',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            minHeight: { xs: 260, md: 520 },
                        }}
                    >
                        <Box
                            component="img"
                            src={photo.url}
                            alt={photo.title}
                            sx={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block', maxHeight: 600 }}
                        />
                    </Box>
                    {/* Right: meta + comments */}
                    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                        {/* Header */}
                        <Box sx={{ px: 2, py: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                <Link component={NextLink} href={`/profile/u/${photo.author?.username}`} underline="none">
                                    <UserAvatar
                                        username={photo.author?.username}
                                        avatarUrl={photo.author?.avatarUrl}
                                        size={32}
                                        fontSize={13}
                                    />
                                </Link>
                                <Typography variant="body2" fontWeight={700}>{photo.author?.username}</Typography>
                            </Box>
                            <Tooltip title="Send to chat">
                                <IconButton size="small" onClick={() => setSendOpen(true)}>
                                    <ShareOutlined sx={{ fontSize: 18 }} />
                                </IconButton>
                            </Tooltip>
                        </Box>

                        <Divider />

                        {/* Caption + comments */}
                        <Box sx={{ flex: 1, overflowY: 'auto', px: 2, py: 1.5 }}>
                            {/* Caption */}
                            <Box sx={{ display: 'flex', gap: 1.5, mb: 2 }}>
                                <UserAvatar
                                    username={photo.author?.username}
                                    avatarUrl={photo.author?.avatarUrl}
                                    size={28}
                                    fontSize={12}
                                    sx={{ flexShrink: 0, mt: 0.25 }}
                                />
                                <Box>
                                    <Typography variant="caption" fontWeight={700} sx={{ mr: 0.75 }}>
                                        {photo.author?.username}
                                    </Typography>
                                    <Typography variant="caption">• {photo.title}</Typography>
                                    {photo.description && (
                                        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                                            {photo.description}
                                        </Typography>
                                    )}
                                    <Typography variant="caption" color="text.disabled" display="block" sx={{ mt: 0.5 }}>
                                        {formatDistanceToNow(new Date(photo.createdAt), { addSuffix: true })}
                                    </Typography>
                                </Box>
                            </Box>

                            <Divider sx={{ mb: 1.5 }} />

                            {/* Comments */}
                            {comments.map((c) => (
                                <Box key={c.id} sx={{ display: 'flex', gap: 1.5, mb: 1.5, alignItems: 'flex-start' }}>
                                    <UserAvatar
                                        username={c.author?.username}
                                        size={28}
                                        fontSize={12}
                                        sx={{ flexShrink: 0, mt: 0.25 }}
                                    />
                                    <Box sx={{ flex: 1, minWidth: 0 }}>
                                        <Typography variant="caption" fontWeight={700} sx={{ mr: 0.75 }}>
                                            {c.author?.username}
                                        </Typography>
                                        <Typography variant="caption">{c.body}</Typography>
                                        <Typography variant="caption" color="text.disabled" display="block">
                                            {formatDistanceToNow(new Date(c.createdAt), { addSuffix: true })}
                                        </Typography>
                                    </Box>
                                    {user?.id === c.authorId && (
                                        <IconButton
                                            size="small"
                                            onClick={() => deleteCommentMutation.mutate(c.id)}
                                            sx={{ color: 'text.disabled', '&:hover': { color: 'error.main' } }}
                                        >
                                            <DeleteOutlined sx={{ fontSize: 14 }} />
                                        </IconButton>
                                    )}
                                </Box>
                            ))}
                        </Box>

                        <Divider />

                        {/* Like + bookmark actions */}
                        <Box sx={{ px: 2, pt: 1, flexShrink: 0 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                                <IconButton size="small" onClick={() => likeMutation.mutate(liked)}>
                                    {liked
                                        ? <FavoriteOutlined color="error" sx={{ fontSize: 22 }} />
                                        : <FavoriteBorderOutlined sx={{ fontSize: 22 }} />
                                    }
                                </IconButton>
                                <IconButton size="small" onClick={() => bookmarkMutation.mutate(isSaved)}>
                                    {isSaved
                                        ? <BookmarkOutlined sx={{ fontSize: 22 }} />
                                        : <BookmarkBorderOutlined sx={{ fontSize: 22 }} />
                                    }
                                </IconButton>
                            </Box>
                            <Typography variant="caption" fontWeight={700} display="block" sx={{ mb: 1 }}>
                                {likeCount} {likeCount === 1 ? 'like' : 'likes'}
                            </Typography>
                        </Box>

                        {/* Comment input */}
                        {user && (
                            <Box sx={{ px: 2, pb: 1.5, display: 'flex', gap: 1, alignItems: 'center', flexShrink: 0 }}>
                                <TextField
                                    size="small"
                                    fullWidth
                                    placeholder="Add a comment..."
                                    value={commentBody}
                                    onChange={(e) => setCommentBody(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' && !e.shiftKey) {
                                            e.preventDefault();
                                            if (commentBody.trim()) addCommentMutation.mutate(commentBody.trim());
                                        }
                                    }}
                                    variant="standard"
                                    InputProps={{ disableUnderline: true }}
                                />
                                <IconButton
                                    size="small"
                                    disabled={!commentBody.trim() || addCommentMutation.isPending}
                                    onClick={() => addCommentMutation.mutate(commentBody.trim())}
                                >
                                    <SendOutlined sx={{ fontSize: 18 }} />
                                </IconButton>
                            </Box>
                        )}
                    </Box>
                </Box>
            </Box>

            <SendPhotoDialog
                open={sendOpen}
                onClose={() => setSendOpen(false)}
                photoId={photo.id}
                photoUrl={photo.url}
                photoTitle={photo.title}
            />
        </Box>
    );
}

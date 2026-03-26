'use client';
import {
    Dialog, Box, Typography, Avatar, IconButton, Divider,
    TextField, Skeleton, Tooltip,
} from '@mui/material';
import {
    CloseOutlined,
    FavoriteOutlined, FavoriteBorderOutlined,
    BookmarkOutlined, BookmarkBorderOutlined,
    SendOutlined, DeleteOutlined,
    EditOutlined, ArchiveOutlined,
} from '@mui/icons-material';
import { useState, useRef, useEffect, useCallback } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { formatDistanceToNow } from 'date-fns';
import { useAuthStore } from '@/store/auth.store';
import { Photo, photosApi } from '@/lib/api/photos.api';
import { likesApi } from '@/lib/api/likes.api';
import { bookmarksApi } from '@/lib/api/bookmarks.api';
import { commentsApi } from '@/lib/api/comments.api';
import NextLink from 'next/link';
import { Link } from '@mui/material';

interface PhotoPopupProps {
    photo: Photo | null;
    onClose: () => void;
    /** Pass these for the owner's own profile page (edit / archive / delete) */
    ownerActions?: {
        onEdit: (photo: Photo) => void;
        onArchive: (photoId: number) => void;
        onDelete: (photoId: number) => void;
        archiving?: boolean;
        deleting?: boolean;
    };
}

export default function PhotoPopup({ photo, onClose, ownerActions }: PhotoPopupProps) {
    const { user } = useAuthStore();
    const qc = useQueryClient();

    const [liked, setLiked] = useState(false);
    const [likeCount, setLikeCount] = useState(0);
    const [saved, setSaved] = useState(false);
    const [commentBody, setCommentBody] = useState('');
    const commentsEndRef = useRef<HTMLDivElement>(null);

    // Tracks which photo id we've already synced from the API, so re-fetches
    // triggered by mutation invalidations don't clobber in-flight optimistic state.
    const apiSyncedRef = useRef<number | null>(null);

    // Fetch authoritative hasLiked / isSaved for the opened photo.
    // Different query sources (feed, bookmarks, profile posts) don't always include
    // these fields, so we always pull a fresh single-photo record to be certain.
    const { data: freshPhoto } = useQuery({
        queryKey: ['photo', photo?.id],
        queryFn: () => photosApi.getOne(photo!.id),
        enabled: !!photo,
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        // Don't retry on server errors (500) — they won't self-heal and retries spam the console.
        // If getOne fails, the component gracefully falls back to the prop data.
        retry: false,
    });

    // Reset to prop values immediately when a different photo is opened
    // (prop acts as a fast placeholder until the API responds).
    useEffect(() => {
        if (photo) {
            apiSyncedRef.current = null;
            setLiked(photo.hasLiked ?? false);
            setLikeCount(photo.likeCount ?? 0);
            setSaved(photo.isSaved ?? false);
            setCommentBody('');
        }
    }, [photo?.id]); // eslint-disable-line react-hooks/exhaustive-deps

    // Override with authoritative API data — only once per popup open.
    // apiSyncedRef prevents this from running again when mutations later
    // invalidate and re-fetch the same ['photo', id] query.
    useEffect(() => {
        if (freshPhoto && apiSyncedRef.current !== freshPhoto.id) {
            apiSyncedRef.current = freshPhoto.id;
            setLiked(freshPhoto.hasLiked ?? false);
            setLikeCount(freshPhoto.likeCount ?? 0);
            setSaved(freshPhoto.isSaved ?? false);
        }
    }, [freshPhoto]);

    const { data: comments = [], isLoading: loadingComments } = useQuery({
        queryKey: ['comments', photo?.id],
        queryFn: () => commentsApi.getForPhoto(photo!.id),
        enabled: !!photo,
    });

    useEffect(() => {
        commentsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [comments.length]);

    const likeMutation = useMutation({
        mutationFn: (currentlyLiked: boolean) =>
            currentlyLiked ? likesApi.unlike(photo!.id) : likesApi.like(photo!.id),
        onMutate: (currentlyLiked) => {
            setLiked(!currentlyLiked);
            setLikeCount(prev => currentlyLiked ? prev - 1 : prev + 1);
            return { wasLiked: currentlyLiked };
        },
        onError: (_, __, ctx) => {
            setLiked(ctx!.wasLiked);
            setLikeCount(prev => ctx!.wasLiked ? prev + 1 : prev - 1);
        },
        onSuccess: () => {
            // Refresh the single-photo cache so the next popup open gets correct hasLiked.
            // apiSyncedRef prevents this re-fetch from overriding the current optimistic state.
            qc.invalidateQueries({ queryKey: ['photo', photo!.id] });
            qc.invalidateQueries({ queryKey: ['photos', 'feed'] });
            qc.invalidateQueries({ queryKey: ['public-photos'] });
        },
    });

    const bookmarkMutation = useMutation({
        mutationFn: (currentlySaved: boolean) =>
            currentlySaved ? bookmarksApi.unsave(photo!.id) : bookmarksApi.save(photo!.id),
        onMutate: (currentlySaved) => {
            setSaved(!currentlySaved);
            return { wasSaved: currentlySaved };
        },
        onError: (_, __, ctx) => { setSaved(ctx!.wasSaved); },
        onSuccess: () => {
            // Refresh the single-photo cache so the next popup open gets correct isSaved.
            // apiSyncedRef prevents this re-fetch from overriding the current optimistic state.
            qc.invalidateQueries({ queryKey: ['photo', photo!.id] });
            qc.invalidateQueries({ queryKey: ['bookmarks'] });
            qc.invalidateQueries({ queryKey: ['photos', 'feed'] });
        },
    });

    const addCommentMutation = useMutation({
        mutationFn: (body: string) => commentsApi.add({ photoId: photo!.id, body }),
        onSuccess: () => {
            setCommentBody('');
            qc.invalidateQueries({ queryKey: ['comments', photo!.id] });
        },
    });

    const deleteCommentMutation = useMutation({
        mutationFn: (id: number) => commentsApi.remove(id),
        onSuccess: () => qc.invalidateQueries({ queryKey: ['comments', photo!.id] }),
    });

    const handleSend = useCallback(() => {
        const body = commentBody.trim();
        if (!body || addCommentMutation.isPending) return;
        addCommentMutation.mutate(body);
    }, [commentBody, addCommentMutation]);

    if (!photo) return null;

    return (
        <Dialog
            open={!!photo}
            onClose={onClose}
            maxWidth="lg"
            fullWidth
            PaperProps={{
                sx: {
                    borderRadius: 2,
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: { xs: 'column', md: 'row' },
                    height: { xs: 'auto', md: '88vh' },
                    maxHeight: { xs: '95vh', md: '88vh' },
                },
            }}
        >
            {/* ── Left panel: image ── */}
            <Box
                sx={{
                    flex: { xs: 'none', md: '0 0 58%' },
                    height: { xs: 280, md: '100%' },
                    bgcolor: '#000',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                    flexShrink: 0,
                }}
            >
                <Box
                    component="img"
                    src={photo.url}
                    alt={photo.title}
                    sx={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
                />
            </Box>

            {/* ── Right panel: info + comments ── */}
            <Box
                sx={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    height: { xs: 'auto', md: '100%' },
                    overflow: 'hidden',
                    minWidth: 0,
                }}
            >
                {/* Header: author */}
                <Box sx={{ px: 2, py: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
                        <Link
                            component={NextLink}
                            href={`/profile/u/${photo.author?.username}`}
                            underline="hover"
                            color="inherit"
                            onClick={onClose}
                            sx={{ flexShrink: 0 }}
                        >
                            <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main', fontSize: 13, fontWeight: 700 }}>
                                {photo.author?.username?.[0].toUpperCase()}
                            </Avatar>
                        </Link>
                        <Typography variant="body2" fontWeight={700} noWrap>
                            {photo.author?.username}
                        </Typography>
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.25, flexShrink: 0 }}>
                        {ownerActions && (
                            <>
                                <Tooltip title="Edit post">
                                    <IconButton size="small" onClick={() => { onClose(); ownerActions.onEdit(photo); }}>
                                        <EditOutlined sx={{ fontSize: 18 }} />
                                    </IconButton>
                                </Tooltip>
                                {photo.isPublished && (
                                    <Tooltip title="Move to archive">
                                        <IconButton
                                            size="small"
                                            color="warning"
                                            onClick={() => ownerActions.onArchive(photo.id)}
                                            disabled={ownerActions.archiving}
                                        >
                                            <ArchiveOutlined sx={{ fontSize: 18 }} />
                                        </IconButton>
                                    </Tooltip>
                                )}
                                <Tooltip title="Delete post">
                                    <IconButton
                                        size="small"
                                        color="error"
                                        onClick={() => ownerActions.onDelete(photo.id)}
                                        disabled={ownerActions.deleting}
                                    >
                                        <DeleteOutlined sx={{ fontSize: 18 }} />
                                    </IconButton>
                                </Tooltip>
                            </>
                        )}
                        <IconButton size="small" onClick={onClose}>
                            <CloseOutlined fontSize="small" />
                        </IconButton>
                    </Box>
                </Box>

                <Divider />

                {/* Scrollable: description + comments */}
                <Box sx={{ flex: 1, overflowY: 'auto', px: 2, py: 1.5 }}>
                    {/* Photo caption block */}
                    <Box sx={{ display: 'flex', gap: 1.5, mb: 2 }}>
                        <Avatar sx={{ width: 28, height: 28, bgcolor: 'primary.main', fontSize: 12, fontWeight: 700, flexShrink: 0, mt: 0.25 }}>
                            {photo.author?.username?.[0].toUpperCase()}
                        </Avatar>
                        <Box sx={{ minWidth: 0 }}>
                            <Typography variant="caption" fontWeight={700} component="span" sx={{ mr: 0.75 }}>
                                {photo.author?.username}
                            </Typography>
                            <Typography variant="caption" fontWeight={600} component="span" color="text.primary">
                                {photo.title}
                            </Typography>
                            {photo.description && (
                                <Typography variant="caption" display="block" color="text.secondary" sx={{ mt: 0.5, lineHeight: 1.5 }}>
                                    {photo.description}
                                </Typography>
                            )}
                            <Typography variant="caption" display="block" color="text.disabled" sx={{ mt: 0.5 }}>
                                {formatDistanceToNow(new Date(photo.createdAt), { addSuffix: true })}
                            </Typography>
                        </Box>
                    </Box>

                    <Divider sx={{ mb: 1.5 }} />

                    {/* Comments */}
                    {loadingComments
                        ? [...Array(3)].map((_, i) => (
                            <Box key={i} sx={{ display: 'flex', gap: 1.5, mb: 1.5 }}>
                                <Skeleton variant="circular" width={28} height={28} />
                                <Box sx={{ flex: 1 }}>
                                    <Skeleton width={80} height={12} />
                                    <Skeleton width="85%" height={12} sx={{ mt: 0.5 }} />
                                </Box>
                            </Box>
                        ))
                        : comments.length === 0
                            ? (
                                <Typography variant="caption" color="text.disabled" sx={{ display: 'block', textAlign: 'center', py: 2 }}>
                                    No comments yet. Be first!
                                </Typography>
                            )
                            : comments.map(comment => {
                                const isOwn = comment.authorId === user?.id;
                                return (
                                    <Box key={comment.id} sx={{ display: 'flex', gap: 1.5, mb: 1.5, alignItems: 'flex-start' }}>
                                        <Avatar sx={{
                                            width: 28, height: 28,
                                            bgcolor: isOwn ? 'primary.main' : 'grey.700',
                                            fontSize: 12, fontWeight: 700,
                                            flexShrink: 0, mt: 0.25,
                                        }}>
                                            {isOwn
                                                ? user?.username?.[0].toUpperCase()
                                                : comment.authorId.toString()[0]
                                            }
                                        </Avatar>
                                        <Box sx={{ flex: 1, minWidth: 0 }}>
                                            <Typography variant="caption" fontWeight={700} component="span" sx={{ mr: 0.75 }}>
                                                {isOwn ? user?.username : `User #${comment.authorId}`}
                                            </Typography>
                                            <Typography variant="caption" component="span" color="text.secondary" sx={{ wordBreak: 'break-word' }}>
                                                {comment.body}
                                            </Typography>
                                            <Typography variant="caption" display="block" color="text.disabled" sx={{ mt: 0.25 }}>
                                                {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                                            </Typography>
                                        </Box>
                                        {isOwn && (
                                            <Tooltip title="Delete">
                                                <IconButton
                                                    size="small"
                                                    onClick={() => deleteCommentMutation.mutate(comment.id)}
                                                    disabled={deleteCommentMutation.isPending}
                                                    sx={{
                                                        opacity: 0.4,
                                                        '&:hover': { opacity: 1 },
                                                        color: 'error.main',
                                                        flexShrink: 0,
                                                        p: 0.25,
                                                    }}
                                                >
                                                    <DeleteOutlined sx={{ fontSize: 14 }} />
                                                </IconButton>
                                            </Tooltip>
                                        )}
                                    </Box>
                                );
                            })
                    }
                    <div ref={commentsEndRef} />
                </Box>

                <Divider />

                {/* Like / bookmark actions */}
                <Box sx={{ px: 1.5, pt: 0.5, pb: 0.25, flexShrink: 0 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Tooltip title={liked ? 'Unlike' : 'Like'}>
                            <IconButton
                                size="small"
                                onClick={() => likeMutation.mutate(liked)}
                                disabled={likeMutation.isPending}
                                sx={{
                                    color: liked ? 'error.main' : 'text.secondary',
                                    transition: 'color 0.15s, transform 0.1s',
                                    '&:active': { transform: 'scale(0.85)' },
                                }}
                            >
                                {liked ? <FavoriteOutlined fontSize="small" /> : <FavoriteBorderOutlined fontSize="small" />}
                            </IconButton>
                        </Tooltip>
                        <Tooltip title={saved ? 'Remove bookmark' : 'Bookmark'}>
                            <IconButton
                                size="small"
                                onClick={() => bookmarkMutation.mutate(saved)}
                                disabled={bookmarkMutation.isPending}
                                sx={{
                                    color: saved ? 'primary.main' : 'text.secondary',
                                    transition: 'color 0.15s',
                                }}
                            >
                                {saved ? <BookmarkOutlined fontSize="small" /> : <BookmarkBorderOutlined fontSize="small" />}
                            </IconButton>
                        </Tooltip>
                    </Box>
                    <Typography variant="caption" fontWeight={700} sx={{ px: 0.5 }}>
                        {likeCount === 0
                            ? 'Be the first to like this'
                            : `${likeCount.toLocaleString()} like${likeCount !== 1 ? 's' : ''}`
                        }
                    </Typography>
                </Box>

                <Divider />

                {/* Comment input */}
                <Box sx={{ px: 2, py: 1, display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
                    <TextField
                        placeholder="Add a comment…"
                        value={commentBody}
                        onChange={e => setCommentBody(e.target.value)}
                        onKeyDown={e => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleSend();
                            }
                        }}
                        variant="standard"
                        size="small"
                        fullWidth
                        multiline
                        maxRows={3}
                        slotProps={{ input: { disableUnderline: true } }}
                        disabled={addCommentMutation.isPending}
                        sx={{ '& textarea, & input': { fontSize: '0.8125rem' } }}
                    />
                    <Tooltip title="Post">
                        <span>
                            <IconButton
                                size="small"
                                onClick={handleSend}
                                disabled={!commentBody.trim() || addCommentMutation.isPending}
                                color="primary"
                                sx={{ flexShrink: 0 }}
                            >
                                <SendOutlined fontSize="small" />
                            </IconButton>
                        </span>
                    </Tooltip>
                </Box>
            </Box>
        </Dialog>
    );
}

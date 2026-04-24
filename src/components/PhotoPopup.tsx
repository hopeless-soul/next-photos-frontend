'use client';
import {
    Dialog, Box, Typography, IconButton, Divider,
    TextField, Skeleton, Tooltip,
} from '@mui/material';
import {
    CloseOutlined,
    FavoriteOutlined, FavoriteBorderOutlined,
    BookmarkOutlined, BookmarkBorderOutlined,
    SendOutlined, DeleteOutlined,
    EditOutlined, ArchiveOutlined,
    ShareOutlined,
} from '@mui/icons-material';
import { useState, useRef, useEffect, useCallback } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import SendPhotoDialog from '@/components/chat/SendPhotoDialog';
import { formatDistanceToNow } from 'date-fns';
import { useAuthStore } from '@/store/auth.store';
import { Photo } from '@/lib/api/photos.api';
import { likesApi } from '@/lib/api/likes.api';
import { bookmarksApi } from '@/lib/api/bookmarks.api';
import { commentsApi } from '@/lib/api/comments.api';
import NextLink from 'next/link';
import { Link } from '@mui/material';
import UserAvatar from '@/components/UserAvatar';
import { useMe } from '@/hooks/useUsers';

interface PhotoPopupProps {
    photo: Photo | null;
    onClose: () => void;
    /** Pass these for the owner's own profile page (edit / archive / delete) */
    ownerActions?: {
        onEdit: (photo: Photo) => void;
        onArchive: (photoId: string) => void;
        onDelete: (photoId: string) => void;
        archiving?: boolean;
        deleting?: boolean;
    };
}

export default function PhotoPopup({ photo, onClose, ownerActions }: PhotoPopupProps) {
    const { user } = useAuthStore();
    const { data: me } = useMe();
    const qc = useQueryClient();

    const [liked, setLiked] = useState(false);
    const [likeCount, setLikeCount] = useState(0);
    const [commentBody, setCommentBody] = useState('');
    const [sendDialogOpen, setSendDialogOpen] = useState(false);
    const commentsEndRef = useRef<HTMLDivElement>(null);

    // isSaved is derived from the bookmarks cache instead of calling GET /photos/:id,
    // which is restricted to admins and returns 500 for regular users.
    // This query shares the same cache key as the Bookmarks tab, so it's typically
    // already warm and costs no extra network request.
    const { data: bookmarks = [] } = useQuery({
        queryKey: ['bookmarks', user?.id],
        queryFn: bookmarksApi.getAll,
        enabled: !!user,
        staleTime: 60_000,
    });

    // GET /likes/photo/:photoId requires no auth and gives the authoritative likeCount.
    // Used to correct the count when the popup is opened from contexts (profile posts,
    // bookmarks tab) that don't include likeCount in the photo object.
    const { data: freshLikeCount } = useQuery({
        queryKey: ['likeCount', photo?.id],
        queryFn: () => likesApi.getLikeCount(photo!.id),
        enabled: !!photo,
        staleTime: 30_000,
    });

    // Reset like/count state when a different photo is opened.
    useEffect(() => {
        if (photo) {
            setLiked(photo.hasLiked ?? false);
            setLikeCount(photo.likeCount ?? 0);
            setCommentBody('');
        }
    }, [photo?.id]); // eslint-disable-line react-hooks/exhaustive-deps

    // Correct likeCount with the authoritative value once it loads.
    // Only runs on initial load per photo (freshLikeCount?.toString() changes when
    // a different photo is opened), not on every mutation-triggered re-fetch.
    useEffect(() => {
        if (freshLikeCount !== undefined) {
            setLikeCount(freshLikeCount);
        }
    }, [freshLikeCount]);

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
            qc.invalidateQueries({ queryKey: ['likeCount', photo!.id] });
            qc.invalidateQueries({ queryKey: ['photos', 'feed'] });
            qc.invalidateQueries({ queryKey: ['public-photos'] });
        },
    });

    const bookmarkMutation = useMutation({
        mutationFn: (currentlySaved: boolean) =>
            currentlySaved ? bookmarksApi.unsave(photo!.id) : bookmarksApi.save(photo!.id),
        // No local state to manage — isSaved is derived from the bookmarks cache below.
        // Optimistic UI is handled by reading bookmarkMutation.isPending + .variables.
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['bookmarks'] });
            qc.invalidateQueries({ queryKey: ['photos', 'feed'] });
        },
    });

    // isSaved truth: bookmarks cache. While the mutation is in flight show the
    // toggled value optimistically (variables holds the boolean passed to mutate()).
    const isSavedInCache = !!photo && bookmarks.some(b => b.id === photo.id);
    const saved = bookmarkMutation.isPending ? !bookmarkMutation.variables : isSavedInCache;

    const addCommentMutation = useMutation({
        mutationFn: (body: string) => commentsApi.add({ photoId: photo!.id, body }),
        onSuccess: () => {
            setCommentBody('');
            qc.invalidateQueries({ queryKey: ['comments', photo!.id] });
        },
    });

    const deleteCommentMutation = useMutation({
        mutationFn: (id: string) => commentsApi.remove(id),
        onSuccess: () => qc.invalidateQueries({ queryKey: ['comments', photo!.id] }),
    });

    const handleSend = useCallback(() => {
        const body = commentBody.trim();
        if (!body || addCommentMutation.isPending) return;
        addCommentMutation.mutate(body);
    }, [commentBody, addCommentMutation]);

    if (!photo) return null;

    return (
        <>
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
                            <UserAvatar
                                username={photo.author?.username}
                                avatarUrl={photo.author?.avatarUrl}
                                size={32}
                                fontSize={13}
                            />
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
                        <Tooltip title="Send to chat">
                            <IconButton size="small" onClick={() => setSendDialogOpen(true)}>
                                <ShareOutlined sx={{ fontSize: 18 }} />
                            </IconButton>
                        </Tooltip>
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
                        <UserAvatar
                            username={photo.author?.username}
                            avatarUrl={photo.author?.avatarUrl}
                            size={28}
                            fontSize={12}
                            sx={{ flexShrink: 0, mt: 0.25 }}
                        />
                        <Box sx={{ minWidth: 0 }}>
                            <Typography variant="caption" fontWeight={700} component="span" sx={{ mr: 0.75 }}>
                                {photo.author?.username}
                            </Typography>
                            <Typography variant="caption" fontWeight={600} component="span" color="text.primary">
                                • {photo.title}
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
                                const isOwn = String(comment.authorId) === user?.id;
                                // Real username for fetching the avatar (undefined → no fetch).
                                const fetchUsername = isOwn
                                    ? user?.username
                                    : comment.author?.username;
                                // Display name may fall back to a placeholder when the relation is not populated.
                                const displayName = fetchUsername ?? `User #${comment.authorId}`;
                                return (
                                    <Box key={comment.id} sx={{ display: 'flex', gap: 1.5, mb: 1.5, alignItems: 'flex-start' }}>
                                        <UserAvatar
                                            username={fetchUsername}
                                            avatarUrl={isOwn ? me?.avatarUrl : undefined}
                                            letter={displayName[0]?.toUpperCase()}
                                            size={28}
                                            fontSize={12}
                                            sx={{ flexShrink: 0, mt: 0.25 }}
                                        />
                                        <Box sx={{ flex: 1, minWidth: 0 }}>
                                            <Typography variant="caption" fontWeight={700} component="span" sx={{ mr: 0.75 }}>
                                                {displayName}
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

        <SendPhotoDialog
            open={sendDialogOpen}
            onClose={() => setSendDialogOpen(false)}
            photoId={photo.id}
            photoUrl={photo.url}
            photoTitle={photo.title}
        />
        </>
    );
}

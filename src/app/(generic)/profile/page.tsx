'use client';
import {
    Box, Typography, Avatar, Button, Tabs, Tab,
    IconButton, Tooltip, Divider, Grid,
    Dialog, DialogTitle, DialogContent, DialogActions,
    TextField, Switch, FormControlLabel,
    Stack, Alert,
} from '@mui/material';
import {
    EditOutlined, AddPhotoAlternateOutlined,
    GridViewOutlined, ArchiveOutlined, CloseOutlined,
} from '@mui/icons-material';
import { useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { useAuthStore } from '@/store/auth.store';
import Navbar from '@/components/layout/navbar';
import { usePublishedPhotos, useArchivedPhotos, useCreatePhoto } from '@/hooks/usePhotos';
import { format } from 'date-fns';
import { useUpdatePhoto, useDeletePhoto, useMoveToArchive } from '@/hooks/usePhotos';
import { WarningAmberOutlined } from '@mui/icons-material';
import { DeleteOutlined } from '@mui/icons-material';

function EmptyState({ label }: { label: string }) {
    return (
        <Box sx={{ py: 10, textAlign: 'center' }}>
            <Typography variant="body1" color="text.secondary">{label}</Typography>
        </Box>
    );
}

function ConfirmDialog({
    open, title, description, onConfirm, onClose, confirmColor = 'error',
}: {
    open: boolean;
    title: string;
    description: string;
    onConfirm: () => void;
    onClose: () => void;
    confirmColor?: 'error' | 'warning' | 'primary';
}) {
    return (
        <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
            <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <WarningAmberOutlined color={confirmColor} fontSize="small" />
                {title}
            </DialogTitle>
            <DialogContent>
                <Typography variant="body2" color="text.secondary">{description}</Typography>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2 }}>
                <Button onClick={onClose} color="inherit" size="small">Cancel</Button>
                <Button onClick={() => { onConfirm(); onClose(); }} color={confirmColor} variant="contained" size="small" disableElevation>
                    Confirm
                </Button>
            </DialogActions>
        </Dialog>
    );
}

function PostDetailDialog({
    photo, onClose, onEdit,
}: {
    photo: any | null;
    onClose: () => void;
    onEdit: (photo: any) => void;
}) {
    const { mutate: deletePhoto, isPending: deleting } = useDeletePhoto();
    const { mutate: moveToArchive, isPending: archiving } = useMoveToArchive();

    const [confirmDelete, setConfirmDelete] = useState(false);
    const [confirmArchive, setConfirmArchive] = useState(false);

    if (!photo) return null;

    return (
        <>
            <Dialog open={!!photo} onClose={onClose} maxWidth="md" fullWidth>
                <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
                    <Typography variant="h6" fontWeight={600}>{photo.title}</Typography>
                    <IconButton size="small" onClick={onClose}><CloseOutlined fontSize="small" /></IconButton>
                </DialogTitle>

                <DialogContent sx={{ p: 0 }}>
                    <Box component="img" src={photo.url} alt={photo.title}
                        sx={{ width: '100%', maxHeight: 480, objectFit: 'cover', display: 'block' }}
                    />
                    <Box sx={{ px: 3, py: 2 }}>
                        <Typography variant="body1" color="text.primary" sx={{ mb: 1 }}>
                            {photo.description}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                            Posted on {format(new Date(photo.createdAt), 'MMMM d, yyyy')}
                        </Typography>
                    </Box>
                </DialogContent>

                <DialogActions sx={{ px: 3, pb: 2, justifyContent: 'space-between' }}>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                        <Tooltip title="Move to archive">
                            <IconButton
                                size="small"
                                color="warning"
                                onClick={() => setConfirmArchive(true)}
                                disabled={archiving || !photo.isPublished}
                            >
                                <ArchiveOutlined fontSize="small" />
                            </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete post">
                            <IconButton size="small" color="error" onClick={() => setConfirmDelete(true)} disabled={deleting}>
                                <DeleteOutlined fontSize="small" />
                            </IconButton>
                        </Tooltip>
                    </Box>
                    <Button
                        variant="outlined" color="inherit" size="small"
                        startIcon={<EditOutlined fontSize="small" />}
                        onClick={() => { onClose(); onEdit(photo); }}
                        sx={{ textTransform: 'none' }}
                    >
                        Edit post
                    </Button>
                </DialogActions>
            </Dialog>

            <ConfirmDialog
                open={confirmArchive}
                title="Move to archive?"
                description="This post will be unpublished and moved to your archive. You can restore it later."
                confirmColor="warning"
                onConfirm={() => moveToArchive(photo.id, { onSuccess: onClose })}
                onClose={() => setConfirmArchive(false)}
            />
            <ConfirmDialog
                open={confirmDelete}
                title="Delete post?"
                description="This post will be soft-deleted. Admins can restore it if needed."
                confirmColor="error"
                onConfirm={() => deletePhoto(photo.id, { onSuccess: onClose })}
                onClose={() => setConfirmDelete(false)}
            />
        </>
    );
}

function PhotoGrid({ photos, onPhotoClick }: { photos: any[]; onPhotoClick: (photo: any) => void }) {
    if (!photos.length) return <EmptyState label="There's no post, yet!" />;
    return (
        <Grid container spacing={0.5} sx={{ mt: 1 }}>
            {photos.map((photo) => (
                <Grid size={4} key={photo.id}>
                    <Box
                        component="img"
                        src={photo.url}
                        alt={photo.title}
                        onClick={() => onPhotoClick(photo)}
                        sx={{
                            width: '100%',
                            aspectRatio: '1 / 1',
                            objectFit: 'cover',
                            display: 'block',
                            cursor: 'pointer',
                            '&:hover': { opacity: 0.85, transition: 'opacity .2s' },
                        }}
                    />
                </Grid>
            ))}
        </Grid>
    );
}

function CreatePostDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
    const { mutate: createPhoto, isPending } = useCreatePhoto();
    const [serverError, setServerError] = useState<string | null>(null);

    const { register, handleSubmit, reset, control, formState: { errors } } = useForm({
        defaultValues: {
            title: '',
            description: '',
            url: '',
            isPublished: true,
        },
    });

    const onSubmit = (data: any) => {
        setServerError(null);
        createPhoto(
            { ...data, isPublished: Boolean(data.isPublished) },
            {
                onSuccess: () => { reset(); onClose(); },
                onError: (error: any) => {
                    const msg = error?.response?.data?.message;
                    setServerError(
                        Array.isArray(msg)
                            ? msg.join(' · ')
                            : (msg ?? 'Something went wrong. Please try again.')
                    );
                },
            }
        );
    };

    // clear error when dialog is closed
    const handleClose = () => { setServerError(null); reset(); onClose(); };

    return (
        <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
            <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                New post
                <IconButton size="small" onClick={handleClose}><CloseOutlined fontSize="small" /></IconButton>
            </DialogTitle>
            <DialogContent>
                <Box component="form" id="create-photo-form" onSubmit={handleSubmit(onSubmit)}>
                    <Stack spacing={2} sx={{ pt: 1 }}>
                        {serverError && (
                            <Alert severity="error" onClose={() => setServerError(null)}>
                                {serverError}
                            </Alert>
                        )}
                        <TextField
                            label="Title"
                            size="small"
                            fullWidth
                            error={!!errors.title}
                            helperText={errors.title?.message as string}
                            {...register('title', {
                                required: 'Title is required',
                                maxLength: { value: 500, message: 'Title must be under 500 characters' },
                            })}
                        />
                        <TextField
                            label="Description"
                            size="small"
                            fullWidth
                            multiline
                            rows={3}
                            error={!!errors.description}
                            helperText={errors.description?.message as string}
                            {...register('description', {
                                required: 'Description is required',
                            })}
                        />
                        <TextField
                            label="Photo URL"
                            size="small"
                            fullWidth
                            error={!!errors.url}
                            helperText={errors.url?.message as string}
                            {...register('url', {
                                required: 'Photo URL is required',
                                pattern: {
                                    value: /^https?:\/\/.+/,
                                    message: 'Must be a valid URL starting with http:// or https://',
                                },
                            })}
                        />
                        <Controller
                            name="isPublished"
                            control={control}
                            render={({ field }) => (
                                <FormControlLabel
                                    control={
                                        <Switch
                                            checked={field.value}
                                            onChange={e => field.onChange(e.target.checked)}
                                        />
                                    }
                                    label="Publish immediately"
                                />
                            )}
                        />
                    </Stack>
                </Box>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2 }}>
                <Button onClick={handleClose} color="inherit" size="small">Cancel</Button>
                <Button
                    type="submit"
                    form="create-photo-form"
                    variant="contained"
                    size="small"
                    disableElevation
                    loading={isPending}
                >
                    Post
                </Button>
            </DialogActions>
        </Dialog>
    );
}

function EditPostDialog({
    photo, onClose,
}: {
    photo: any | null;
    onClose: () => void;
}) {
    const { mutate: updatePhoto, isPending } = useUpdatePhoto();
    const [serverError, setServerError] = useState<string | null>(null);

    const { register, handleSubmit, reset, control, formState: { errors } } = useForm({
        defaultValues: {
            title: photo?.title,
            description: photo?.description,
            isPublished: photo?.isPublished,
        },
    });

    useEffect(() => {
        if (photo) {
            reset({ title: photo.title, description: photo.description, isPublished: photo.isPublished });
            setServerError(null);
        }
    }, [photo, reset]);

    if (!photo) return null;

    const onSubmit = (data: any) => {
        setServerError(null);
        updatePhoto(
            { id: photo.id, data: { ...data, isPublished: Boolean(data.isPublished) } },
            {
                onSuccess: onClose,
                onError: (error: any) => {
                    const msg = error?.response?.data?.message;
                    setServerError(
                        Array.isArray(msg)
                            ? msg.join(' · ')
                            : (msg ?? 'Something went wrong. Please try again.')
                    );
                },
            }
        );
    };

    return (
        <Dialog open={!!photo} onClose={onClose} maxWidth="xs" fullWidth>
            <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                Edit post
                <IconButton size="small" onClick={onClose}><CloseOutlined fontSize="small" /></IconButton>
            </DialogTitle>
            <DialogContent>
                <Box component="form" id="edit-photo-form" onSubmit={handleSubmit(onSubmit)}>
                    <Stack spacing={2} sx={{ pt: 1 }}>
                        {serverError && (
                            <Alert severity="error" onClose={() => setServerError(null)}>
                                {serverError}
                            </Alert>
                        )}
                        <TextField
                            label="Title"
                            size="small"
                            fullWidth
                            error={!!errors.title}
                            helperText={errors.title?.message as string}
                            {...register('title', {
                                required: 'Title is required',
                                maxLength: { value: 500, message: 'Title must be under 500 characters' },
                            })}
                        />
                        <TextField
                            label="Description"
                            size="small"
                            fullWidth
                            multiline
                            rows={3}
                            error={!!errors.description}
                            helperText={errors.description?.message as string}
                            {...register('description', {
                                required: 'Description is required',
                            })}
                        />
                        <Controller
                            name="isPublished"
                            control={control}
                            render={({ field }) => (
                                <FormControlLabel
                                    control={
                                        <Switch
                                            checked={field.value}
                                            onChange={e => field.onChange(e.target.checked)}
                                        />
                                    }
                                    label="Published"
                                />
                            )}
                        />
                    </Stack>
                </Box>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2 }}>
                <Button onClick={onClose} color="inherit" size="small">Cancel</Button>
                <Button
                    type="submit"
                    form="edit-photo-form"
                    variant="contained"
                    size="small"
                    disableElevation
                    loading={isPending}
                >
                    Save
                </Button>
            </DialogActions>
        </Dialog>
    );
}

export default function ProfilePage() {
    const [mounted, setMounted] = useState(false);
    const [tab, setTab] = useState(0);
    const [createOpen, setCreateOpen] = useState(false);
    const [selectedPhoto, setSelectedPhoto] = useState<any | null>(null);
    const [editPhoto, setEditPhoto] = useState<any | null>(null);

    const { user } = useAuthStore();
    const { data: posts = [] } = usePublishedPhotos();
    const { data: archived = [] } = useArchivedPhotos();

    useEffect(() => { setMounted(true); }, []);

    if (!mounted) return null;

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <Navbar />

            <Box sx={{ maxWidth: 740, mx: 'auto', width: '100%', px: 2, pt: 6, pb: 4 }}>
                <Box sx={{ display: 'flex', gap: 5, alignItems: 'flex-start', mb: 4 }}>
                    <Avatar sx={{ width: 96, height: 96, bgcolor: 'primary.main', fontSize: 36, fontWeight: 700, flexShrink: 0 }}>
                        {user?.username?.[0].toUpperCase()}
                    </Avatar>

                    <Box sx={{ flex: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap', mb: 0.5 }}>
                            <Typography variant="h6" fontWeight={600} lineHeight={1}>
                                {user?.username}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                {user?.email}
                            </Typography>
                        </Box>

                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                            <b style={{ color: 'inherit' }}>{posts.length}</b> posts
                        </Typography>

                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5, fontStyle: 'italic' }}>
                            No bio yet.
                        </Typography>

                        <Box sx={{ display: 'flex', gap: 1 }}>
                            <Button
                                variant="outlined" color="inherit" size="small"
                                startIcon={<EditOutlined fontSize="small" />}
                                disableElevation
                                href='/profile/settings'
                                sx={{ textTransform: 'none', borderRadius: 2 }}
                            >
                                Edit profile
                            </Button>
                            <Tooltip title="Create post">
                                <Button
                                    variant="outlined" color="inherit" size="small"
                                    startIcon={<AddPhotoAlternateOutlined fontSize="small" />}
                                    disableElevation
                                    sx={{ textTransform: 'none', borderRadius: 2 }}
                                    onClick={() => setCreateOpen(true)}
                                >
                                    New post
                                </Button>
                            </Tooltip>
                        </Box>
                    </Box>
                </Box>

                <Divider />

                <Tabs value={tab} onChange={(_, v) => setTab(v)} centered sx={{ mb: 1 }}>
                    <Tab icon={<GridViewOutlined fontSize="small" />} iconPosition="start" label="Posts" sx={{ textTransform: 'none', minHeight: 48 }} />
                    <Tab icon={<ArchiveOutlined fontSize="small" />} iconPosition="start" label="Archived" sx={{ textTransform: 'none', minHeight: 48 }} />
                </Tabs>

                {tab === 0 && <PhotoGrid photos={posts} onPhotoClick={setSelectedPhoto} />}
                {tab === 1 && <PhotoGrid photos={archived} onPhotoClick={setSelectedPhoto} />}
            </Box>

            <CreatePostDialog open={createOpen} onClose={() => setCreateOpen(false)} />

            <PostDetailDialog
                photo={selectedPhoto}
                onClose={() => setSelectedPhoto(null)}
                onEdit={(photo) => setEditPhoto(photo)}
            />

            <EditPostDialog
                photo={editPhoto}
                onClose={() => setEditPhoto(null)}
            />
        </Box>
    );
}
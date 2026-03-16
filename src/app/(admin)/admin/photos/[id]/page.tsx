'use client';
import {
    Box, Typography, Button, Stack, Chip, Alert,
    IconButton, Tooltip, Paper, Divider, TextField,
    FormControlLabel, Switch,
} from '@mui/material';
import {
    ArrowBackOutlined, PersonOutlined,
    VisibilityOutlined, VisibilityOffOutlined,
    OpenInNewOutlined,
} from '@mui/icons-material';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm, Controller } from 'react-hook-form';
import { photosApi } from '@/lib/api/photos.api';
import { format } from 'date-fns';
import { useEffect, useState } from 'react';

export const dynamic = 'force-dynamic';

function Section({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <Paper variant="outlined" sx={{ p: 3, borderRadius: 2 }}>
            <Typography variant="subtitle2" fontWeight={700} mb={2} color="text.secondary"
                textTransform="uppercase" letterSpacing={0.5}>
                {title}
            </Typography>
            {children}
        </Paper>
    );
}

function MetaRow({ label, value }: { label: string; value: React.ReactNode }) {
    return (
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', py: 0.75 }}>
            <Typography variant="body2" color="text.secondary" sx={{ minWidth: 110 }}>
                {label}
            </Typography>
            <Typography variant="body2" color="text.primary">{value}</Typography>
        </Box>
    );
}

export default function AdminPhotoEditPage() {
    const { id } = useParams<{ id: string }>();
    const photoId = Number(id);
    const router = useRouter();
    const qc = useQueryClient();

    const [saveError, setSaveError] = useState<string | null>(null);
    const [saveSuccess, setSaveSuccess] = useState(false);

    // ── data ──────────────────────────────────────────────────────────────────

    const { data: photo, isLoading } = useQuery({
        queryKey: ['photos', photoId],
        queryFn: () => photosApi.getOne(photoId),
    });

    // ── mutations ─────────────────────────────────────────────────────────────

    const updatePhoto = useMutation({
        mutationFn: (data: any) => photosApi.update(photoId, data),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['photos', photoId] });
            qc.invalidateQueries({ queryKey: ['photos', 'admin'] });
        },
    });

    // ── form ──────────────────────────────────────────────────────────────────

    const { register, handleSubmit, reset, control, formState: { errors, isDirty } } = useForm({
        defaultValues: { title: '', description: '', url: '', isPublished: false },
    });

    useEffect(() => {
        if (photo) {
            reset({
                title: photo.title,
                description: photo.description,
                url: photo.url,
                isPublished: photo.isPublished,
            });
        }
    }, [photo, reset]);

    const onSubmit = (data: any) => {
        setSaveError(null);
        setSaveSuccess(false);
        updatePhoto.mutate(
            { ...data, isPublished: Boolean(data.isPublished) },
            {
                onSuccess: () => setSaveSuccess(true),
                onError: (err: any) => {
                    const msg = err?.response?.data?.message;
                    setSaveError(Array.isArray(msg) ? msg.join(' · ') : (msg ?? 'Update failed'));
                },
            }
        );
    };

    // ── render ────────────────────────────────────────────────────────────────

    if (isLoading) {
        return <Box sx={{ p: 4 }}><Typography color="text.secondary">Loading…</Typography></Box>;
    }

    if (!photo) {
        return <Box sx={{ p: 4 }}><Typography color="error">Photo not found.</Typography></Box>;
    }

    return (
        <Box>
            {/* header */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
                <IconButton size="small" onClick={() => router.back()}>
                    <ArrowBackOutlined fontSize="small" />
                </IconButton>
                <Box sx={{ flex: 1 }}>
                    <Typography variant="h6" fontWeight={700} lineHeight={1}>{photo.title}</Typography>
                    <Typography variant="caption" color="text.secondary">Photo #{photo.id}</Typography>
                </Box>
                <Chip
                    label={photo.isPublished ? 'Published' : 'Archived'}
                    size="small"
                    color={photo.isPublished ? 'success' : 'default'}
                />
                {/* quick toggle visibility without saving whole form */}
                <Tooltip title={photo.isPublished ? 'Unpublish' : 'Publish'}>
                    <IconButton
                        size="small"
                        onClick={() => updatePhoto.mutate({ isPublished: !photo.isPublished })}
                    >
                        {photo.isPublished
                            ? <VisibilityOffOutlined fontSize="small" />
                            : <VisibilityOutlined fontSize="small" />}
                    </IconButton>
                </Tooltip>
            </Box>

            <Stack spacing={3}>

                {/* ── preview image ── */}
                <Section title="Preview">
                    <Box
                        component="img"
                        src={photo.url}
                        alt={photo.title}
                        sx={{
                            width: '100%',
                            maxHeight: 360,
                            objectFit: 'contain',
                            borderRadius: 1,
                            display: 'block',
                            bgcolor: 'action.hover',
                        }}
                        onError={(e: any) => { e.target.style.display = 'none'; }}
                    />
                </Section>

                {/* ── edit form ── */}
                <Section title="Edit">
                    <Box component="form" onSubmit={handleSubmit(onSubmit)}>
                        <Stack spacing={2}>
                            <TextField
                                label="Title"
                                size="small"
                                fullWidth
                                error={!!errors.title}
                                helperText={errors.title?.message as string}
                                {...register('title', {
                                    required: 'Title is required',
                                    maxLength: { value: 500, message: 'Max 500 characters' },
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
                                {...register('description', { required: 'Description is required' })}
                            />
                            <TextField
                                label="Photo URL"
                                size="small"
                                fullWidth
                                error={!!errors.url}
                                helperText={errors.url?.message as string}
                                {...register('url', {
                                    required: 'URL is required',
                                    pattern: {
                                        value: /^https?:\/\/.+/,
                                        message: 'Must start with http:// or https://',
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
                                        label="Published"
                                    />
                                )}
                            />
                        </Stack>

                        {saveError && (
                            <Alert severity="error" sx={{ mt: 2 }} onClose={() => setSaveError(null)}>
                                {saveError}
                            </Alert>
                        )}
                        {saveSuccess && (
                            <Alert severity="success" sx={{ mt: 2 }} onClose={() => setSaveSuccess(false)}>
                                Photo updated successfully.
                            </Alert>
                        )}

                        <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
                            <Button
                                type="submit"
                                variant="contained"
                                size="small"
                                disableElevation
                                disabled={!isDirty || updatePhoto.isPending}
                                loading={updatePhoto.isPending}
                            >
                                Save changes
                            </Button>
                        </Box>
                    </Box>
                </Section>

                <Divider />

                {/* ── meta ── */}
                <Section title="Details">
                    <MetaRow
                        label="Author"
                        value={
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                <PersonOutlined fontSize="small" sx={{ color: 'text.secondary' }} />
                                <Typography variant="body2">{photo.author?.username ?? '—'}</Typography>
                                {photo.author && (
                                    <Tooltip title="Edit this user">
                                        <IconButton
                                            size="small"
                                            onClick={() => router.push(`/admin/users/${photo.author!.id}`)}
                                        >
                                            <OpenInNewOutlined sx={{ fontSize: 14 }} />
                                        </IconButton>
                                    </Tooltip>
                                )}
                            </Box>
                        }
                    />
                    <Divider sx={{ my: 0.5 }} />
                    <MetaRow
                        label="Created"
                        value={format(new Date(photo.createdAt), 'MMM d, yyyy · HH:mm')}
                    />
                    <Divider sx={{ my: 0.5 }} />
                    <MetaRow
                        label="Last edited"
                        value={
                            (photo as any).updatedAt
                                ? format(new Date((photo as any).updatedAt), 'MMM d, yyyy · HH:mm')
                                : '—'
                        }
                    />
                    <Divider sx={{ my: 0.5 }} />
                    <MetaRow
                        label="Status"
                        value={
                            <Chip
                                label={photo.isPublished ? 'Published' : 'Archived'}
                                size="small"
                                color={photo.isPublished ? 'success' : 'default'}
                            />
                        }
                    />
                </Section>

            </Stack>
        </Box>
    );
}
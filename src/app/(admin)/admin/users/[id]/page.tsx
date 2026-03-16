'use client';
import {
    Box, Typography, Avatar, Button, Divider, Grid,
    TextField, Stack, Chip, Alert, IconButton,
    Tooltip, Paper,
} from '@mui/material';
import {
    ArrowBackOutlined, DeleteOutlined,
    VisibilityOutlined, VisibilityOffOutlined, EditOutlined,
} from '@mui/icons-material';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm, Controller } from 'react-hook-form';
import { usersApi } from '@/lib/api/users.api';
import { photosApi } from '@/lib/api/photos.api';
import { DataGrid, GridColDef, GridRenderCellParams } from '@mui/x-data-grid';
import { format } from 'date-fns';
import { useEffect, useState } from 'react';
import { PhotoPreview } from '@/components/admin/PhotoPreview';
import { PreviewOutlined } from '@mui/icons-material';

export const dynamic = 'force-dynamic';

// ── helpers ──────────────────────────────────────────────────────────────────

function Section({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <Paper variant="outlined" sx={{ p: 3, borderRadius: 2 }}>
            <Typography variant="subtitle2" fontWeight={700} mb={2} color="text.secondary" textTransform="uppercase" letterSpacing={0.5}>
                {title}
            </Typography>
            {children}
        </Paper>
    );
}

// ── page ─────────────────────────────────────────────────────────────────────

export default function AdminUserEditPage() {
    const { id } = useParams<{ id: string }>();
    const userId = Number(id);
    const router = useRouter();
    const qc = useQueryClient();

    const [previewPhoto, setPreviewPhoto] = useState<any | null>(null);


    // ── data ──────────────────────────────────────────────────────────────────

    const { data: user, isLoading: userLoading } = useQuery({
        queryKey: ['users', userId],
        queryFn: () => usersApi.getAll({ id: userId }).then(r => r[0]),
    });

    const { data: photos = [], isLoading: photosLoading } = useQuery({
        queryKey: ['photos', 'admin', { authorId: userId }],
        queryFn: () => photosApi.getAll({ authorId: userId }),
        enabled: !!userId,
    });

    // ── mutations ─────────────────────────────────────────────────────────────

    const updateUser = useMutation({
        mutationFn: (data: any) => usersApi.update(userId, data),
        onSuccess: () => qc.invalidateQueries({ queryKey: ['users', userId] }),
    });

    const updatePhoto = useMutation({
        mutationFn: ({ id, data }: any) => photosApi.update(id, data),
        onSuccess: () => qc.invalidateQueries({ queryKey: ['photos', 'admin', { authorId: userId }] }),
    });

    const deletePhoto = useMutation({
        mutationFn: photosApi.remove,
        onSuccess: () => qc.invalidateQueries({ queryKey: ['photos', 'admin', { authorId: userId }] }),
    });

    // ── profile form ──────────────────────────────────────────────────────────

    const [profileError, setProfileError] = useState<string | null>(null);
    const [profileSuccess, setProfileSuccess] = useState(false);

    const { register, handleSubmit, reset, formState: { errors, isDirty } } = useForm({
        defaultValues: { username: '', email: '', name: '', password: '' },
    });


    useEffect(() => {
        if (user) reset({ username: user.username, email: user.email, name: (user as any).name ?? '' });
    }, [user, reset]);

    const onProfileSubmit = (data: any) => {
        setProfileError(null);
        setProfileSuccess(false);
        // strip empty password so backend ignores it
        if (!data.password) delete data.password;
        updateUser.mutate(data, {
            onSuccess: () => setProfileSuccess(true),
            onError: (err: any) => {
                const msg = err?.response?.data?.message;
                setProfileError(Array.isArray(msg) ? msg.join(' · ') : (msg ?? 'Update failed'));
            },
        });
    };

    // ── photos columns ────────────────────────────────────────────────────────

    const photoColumns: GridColDef[] = [
        { field: 'id', headerName: 'ID', width: 60 },
        { field: 'title', headerName: 'Title', flex: 1 },
        {
            field: 'isPublished', headerName: 'Status', width: 110,
            renderCell: (p: GridRenderCellParams) => (
                <Chip
                    label={p.value ? 'Published' : 'Archived'}
                    size="small"
                    color={p.value ? 'success' : 'default'}
                />
            ),
        },
        {
            field: 'createdAt', headerName: 'Date', width: 120,
            renderCell: (p: GridRenderCellParams) => format(new Date(p.value), 'MMM d, yyyy'),
        },
        {
            field: 'actions', headerName: 'Actions', width: 120, sortable: false,
            renderCell: (p: GridRenderCellParams) => (
                <Box sx={{ display: 'flex', alignItems: 'center', height: '100%' }}>
                    <Stack direction="row">
                        <Tooltip title="Preview">
                            <IconButton size="small" onClick={() => setPreviewPhoto(p.row)}>
                                <PreviewOutlined fontSize="small" />
                            </IconButton>
                        </Tooltip>
                        <Tooltip title={p.row.isPublished ? 'Unpublish' : 'Publish'}>
                            <IconButton
                                size="small"
                                onClick={() => updatePhoto.mutate({ id: p.row.id, data: { isPublished: !p.row.isPublished } })}
                            >
                                {p.row.isPublished
                                    ? <VisibilityOffOutlined fontSize="small" />
                                    : <VisibilityOutlined fontSize="small" />}
                            </IconButton>
                        </Tooltip>
                        <Tooltip title="Edit (coming soon)">
                            {/* no-op for now */}
                            <span>
                                <IconButton size="small" disabled>
                                    <EditOutlined fontSize="small" />
                                </IconButton>
                            </span>
                        </Tooltip>
                        <Tooltip title="Delete">
                            <IconButton
                                size="small"
                                color="error"
                                onClick={() => deletePhoto.mutate(p.row.id)}
                            >
                                <DeleteOutlined fontSize="small" />
                            </IconButton>
                        </Tooltip>
                    </Stack>
                </Box>
            ),
        },
    ];

    // ── render ────────────────────────────────────────────────────────────────

    if (userLoading) {
        return <Box sx={{ p: 4 }}><Typography color="text.secondary">Loading…</Typography></Box>;
    }

    if (!user) {
        return <Box sx={{ p: 4 }}><Typography color="error">User not found.</Typography></Box>;
    }

    return (
        <Box>
            {/* header */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
                <IconButton size="small" onClick={() => router.back()}>
                    <ArrowBackOutlined fontSize="small" />
                </IconButton>
                <Avatar sx={{ width: 36, height: 36, bgcolor: 'primary.main', fontWeight: 700 }}>
                    {user.username?.[0]?.toUpperCase()}
                </Avatar>
                <Box>
                    <Typography variant="h6" fontWeight={700} lineHeight={1}>{user.username}</Typography>
                    <Typography variant="caption" color="text.secondary">{user.email}</Typography>
                </Box>
                <Box sx={{ ml: 1, display: 'flex', gap: 0.5 }}>
                    {user.roles.map(r => (
                        <Chip key={r} label={r} size="small" color={r === 'admin' ? 'warning' : 'default'} />
                    ))}
                    <Chip
                        label={user.isActive ? 'Active' : 'Inactive'}
                        size="small"
                        color={user.isActive ? 'success' : 'error'}
                    />
                </Box>
            </Box>

            <Stack spacing={3}>

                {/* ── profile form ── */}
                <Section title="Profile">
                    <Box component="form" onSubmit={handleSubmit(onProfileSubmit)}>
                        <Grid container spacing={2}>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <TextField
                                    label="Username"
                                    size="small"
                                    fullWidth
                                    error={!!errors.username}
                                    helperText={errors.username?.message as string}
                                    {...register('username', { required: 'Username is required' })}
                                />
                            </Grid>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <TextField
                                    label="Email"
                                    size="small"
                                    fullWidth
                                    error={!!errors.email}
                                    helperText={errors.email?.message as string}
                                    {...register('email', {
                                        required: 'Email is required',
                                        pattern: { value: /^\S+@\S+\.\S+$/, message: 'Invalid email' },
                                    })}
                                />
                            </Grid>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <TextField
                                    label="Name"
                                    size="small"
                                    fullWidth
                                    {...register('name')}
                                />
                            </Grid>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <TextField
                                    label="New password"
                                    type="password"
                                    size="small"
                                    fullWidth
                                    placeholder="Leave blank to keep current"
                                    helperText={errors.password?.message as string}
                                    error={!!errors.password}
                                    {...register('password', {
                                        minLength: { value: 6, message: 'Password must be at least 6 characters' },
                                    })}
                                />
                            </Grid>
                        </Grid>

                        {profileError && (
                            <Alert severity="error" sx={{ mt: 2 }} onClose={() => setProfileError(null)}>
                                {profileError}
                            </Alert>
                        )}
                        {profileSuccess && (
                            <Alert severity="success" sx={{ mt: 2 }} onClose={() => setProfileSuccess(false)}>
                                Profile updated successfully.
                            </Alert>
                        )}

                        <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
                            <Button
                                type="submit"
                                variant="contained"
                                size="small"
                                disableElevation
                                disabled={!isDirty || updateUser.isPending}
                                loading={updateUser.isPending}
                            >
                                Save changes
                            </Button>
                        </Box>
                    </Box>
                </Section>

                <Divider />

                {/* ── user's posts ── */}
                <Section title={`Posts (${photos.length})`}>
                    <DataGrid
                        rows={photos}
                        columns={photoColumns}
                        autoHeight
                        loading={photosLoading}
                        pageSizeOptions={[5, 10, 25]}
                        initialState={{ pagination: { paginationModel: { pageSize: 5 } } }}
                        disableRowSelectionOnClick
                        sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2 }}
                    />
                </Section>

            </Stack>
        </Box>
    );
}
'use client';
import {
    Box, Drawer, List, ListItem, ListItemIcon, ListItemButton,
    ListItemText, Tooltip, Divider, Typography, Paper,
    TextField, Stack, IconButton, Chip, Avatar,
    Dialog, DialogTitle, DialogContent, DialogActions, Button,
} from '@mui/material';
import {
    DashboardOutlined, PeopleOutlined, PhotoLibraryOutlined,
    ChevronRightOutlined, ChevronLeftOutlined,
    DeleteOutlined, RestoreOutlined, VisibilityOutlined,
    VisibilityOffOutlined,
} from '@mui/icons-material';
import { DataGrid, GridColDef, GridRenderCellParams } from '@mui/x-data-grid';
import { useState, useEffect, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/store/auth.store';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/layout/navbar';
import { usersApi } from '@/lib/api/users.api';
import { photosApi } from '@/lib/api/photos.api';
import { format } from 'date-fns';

const SIDEBAR_W = 220;
const COLLAPSED_W = 64;

// ── Stat card ──────────────────────────────────────────────
function StatCard({ label, value }: { label: string; value: number | string }) {
    return (
        <Paper variant="outlined" sx={{ p: 3, flex: 1, borderRadius: 2, textAlign: 'center' }}>
            <Typography variant="h4" fontWeight={700}>{value}</Typography>
            <Typography variant="body2" color="text.secondary" mt={0.5}>{label}</Typography>
        </Paper>
    );
}

// ── Filter bar ─────────────────────────────────────────────
function FilterBar({ fields, onSearch }: {
    fields: { key: string; label: string; type?: string }[];
    onSearch: (params: Record<string, string>) => void;
}) {
    const [values, setValues] = useState<Record<string, string>>({});
    return (
        <Stack direction="row" spacing={1.5} sx={{ mb: 2, flexWrap: 'wrap' }}>
            {fields.map(f => (
                <TextField
                    key={f.key}
                    label={f.label}
                    size="small"
                    type={f.type ?? 'text'}
                    value={values[f.key] ?? ''}
                    onChange={e => setValues(p => ({ ...p, [f.key]: e.target.value }))}
                    sx={{ width: f.type === 'date' ? 160 : 180 }}
                    InputLabelProps={f.type === 'date' ? { shrink: true } : undefined}
                />
            ))}
            <Button variant="outlined" color="inherit" size="small" onClick={() => onSearch(values)}>
                Search
            </Button>
            <Button variant="text" color="inherit" size="small" onClick={() => { setValues({}); onSearch({}); }}>
                Clear
            </Button>
        </Stack>
    );
}

// ── Photo preview dialog ───────────────────────────────────
function PhotoPreview({ photo, onClose }: { photo: any | null; onClose: () => void }) {
    if (!photo) return null;
    return (
        <Dialog open={!!photo} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between' }}>
                {photo.title}
                <Chip label={photo.isPublished ? 'Published' : 'Archived'} size="small"
                    color={photo.isPublished ? 'success' : 'default'} />
            </DialogTitle>
            <DialogContent sx={{ p: 0 }}>
                <Box component="img" src={photo.url} alt={photo.title}
                    sx={{ width: '100%', maxHeight: 400, objectFit: 'cover', display: 'block' }} />
                <Box sx={{ p: 2 }}>
                    <Typography variant="body2" color="text.secondary">{photo.description}</Typography>
                    <Typography variant="caption" color="text.disabled" sx={{ mt: 1, display: 'block' }}>
                        By {photo.author?.username} · {format(new Date(photo.createdAt), 'MMM d, yyyy')}
                    </Typography>
                </Box>
            </DialogContent>
            <DialogActions><Button onClick={onClose} color="inherit">Close</Button></DialogActions>
        </Dialog>
    );
}

// ── Main page ──────────────────────────────────────────────
type Section = 'dashboard' | 'users' | 'photos';

export default function AdminPage() {
    const [mounted, setMounted] = useState(false);
    const [expanded, setExpanded] = useState(false);
    const [section, setSection] = useState<Section>('dashboard');
    const [userParams, setUserParams] = useState<Record<string, string>>({});
    const [photoParams, setPhotoParams] = useState<Record<string, string>>({});
    const [previewPhoto, setPreviewPhoto] = useState<any | null>(null);

    const { isLoggedIn, user } = useAuthStore();
    const router = useRouter();
    const qc = useQueryClient();

    useEffect(() => { setMounted(true); }, []);
    useEffect(() => {
        if (mounted && (!isLoggedIn() || !user?.roles?.includes('admin'))) {
            router.replace('/feed');
        }
    }, [mounted, isLoggedIn, user, router]);

    // ── Queries ──
    const { data: users = [] } = useQuery({ queryKey: ['users', userParams], queryFn: () => usersApi.getAll(userParams) });
    const { data: photos = [] } = useQuery({ queryKey: ['photos', 'admin', photoParams], queryFn: () => photosApi.getAll(photoParams) });

    // ── Mutations ──
    const updateUser = useMutation({ mutationFn: ({ id, data }: any) => usersApi.update(id, data), onSuccess: () => qc.invalidateQueries({ queryKey: ['users'] }) });
    const deleteUser = useMutation({ mutationFn: usersApi.remove, onSuccess: () => qc.invalidateQueries({ queryKey: ['users'] }) });
    const updatePhoto = useMutation({ mutationFn: ({ id, data }: any) => photosApi.update(id, data), onSuccess: () => qc.invalidateQueries({ queryKey: ['photos'] }) });
    const deletePhoto = useMutation({ mutationFn: photosApi.remove, onSuccess: () => qc.invalidateQueries({ queryKey: ['photos'] }) });

    if (!mounted) return null;
    if (!isLoggedIn() || !user?.roles?.includes('admin')) return null;

    // ── Stats ──
    const published = photos.filter((p: any) => p.isPublished).length;
    const unpublished = photos.length - published;

    // ── User columns ──
    const userCols: GridColDef[] = [
        { field: 'id', headerName: 'ID', width: 70 },
        {
            field: 'username', headerName: 'Username', flex: 1,
            renderCell: (p: GridRenderCellParams) => (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Avatar sx={{ width: 24, height: 24, fontSize: 11, bgcolor: 'primary.main' }}>
                        {p.value?.[0]?.toUpperCase()}
                    </Avatar>
                    {p.value}
                </Box>
            ),
        },
        { field: 'email', headerName: 'Email', flex: 1 },
        {
            field: 'roles', headerName: 'Roles', width: 130,
            renderCell: (p: GridRenderCellParams) => (
                <Box sx={{ display: 'flex', gap: 0.5 }}>
                    {p.value?.map((r: string) => <Chip key={r} label={r} size="small" color={r === 'admin' ? 'warning' : 'default'} />)}
                </Box>
            ),
        },
        {
            field: 'isActive', headerName: 'Active', width: 90,
            renderCell: (p: GridRenderCellParams) => (
                <Chip label={p.value ? 'Active' : 'Inactive'} size="small" color={p.value ? 'success' : 'error'} />
            ),
        },
        {
            field: 'createdAt', headerName: 'Joined', width: 120,
            renderCell: (p: GridRenderCellParams) => format(new Date(p.value), 'MMM d, yyyy'),
        },
        {
            field: 'actions', headerName: 'Actions', width: 120, sortable: false,
            renderCell: (p: GridRenderCellParams) => (
                <Stack direction="row">
                    <Tooltip title={p.row.isActive ? 'Deactivate' : 'Activate'}>
                        <IconButton size="small" onClick={() => updateUser.mutate({ id: p.row.id, data: { isActive: !p.row.isActive } })}>
                            {p.row.isActive ? <VisibilityOffOutlined fontSize="small" /> : <VisibilityOutlined fontSize="small" />}
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Promote/Demote admin">
                        <IconButton size="small" onClick={() => {
                            const isAdmin = p.row.roles.includes('admin');
                            updateUser.mutate({ id: p.row.id, data: { roles: isAdmin ? ['user'] : ['admin', 'user'] } });
                        }}>
                            <PeopleOutlined fontSize="small" />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                        <IconButton size="small" color="error" onClick={() => deleteUser.mutate(p.row.id)}>
                            <DeleteOutlined fontSize="small" />
                        </IconButton>
                    </Tooltip>
                </Stack>
            ),
        },
    ];

    // ── Photo columns ──
    const photoCols: GridColDef[] = [
        { field: 'id', headerName: 'ID', width: 70 },
        { field: 'title', headerName: 'Title', flex: 1 },
        {
            field: 'author', headerName: 'Author', width: 140,
            renderCell: (p: GridRenderCellParams) => p.value?.username ?? '—',
        },
        {
            field: 'isPublished', headerName: 'Status', width: 120,
            renderCell: (p: GridRenderCellParams) => (
                <Chip label={p.value ? 'Published' : 'Archived'} size="small" color={p.value ? 'success' : 'default'} />
            ),
        },
        {
            field: 'createdAt', headerName: 'Date', width: 120,
            renderCell: (p: GridRenderCellParams) => format(new Date(p.value), 'MMM d, yyyy'),
        },
        {
            field: 'actions', headerName: 'Actions', width: 140, sortable: false,
            renderCell: (p: GridRenderCellParams) => (
                <Stack direction="row">
                    <Tooltip title="Preview">
                        <IconButton size="small" onClick={() => setPreviewPhoto(p.row)}>
                            <VisibilityOutlined fontSize="small" />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title={p.row.isPublished ? 'Unpublish' : 'Publish'}>
                        <IconButton size="small" onClick={() => updatePhoto.mutate({ id: p.row.id, data: { isPublished: !p.row.isPublished } })}>
                            {p.row.isPublished ? <VisibilityOffOutlined fontSize="small" /> : <VisibilityOutlined fontSize="small" />}
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                        <IconButton size="small" color="error" onClick={() => deletePhoto.mutate(p.row.id)}>
                            <DeleteOutlined fontSize="small" />
                        </IconButton>
                    </Tooltip>
                </Stack>
            ),
        },
    ];

    const navItems = [
        { key: 'dashboard', label: 'Dashboard', icon: <DashboardOutlined /> },
        { key: 'users', label: 'Users', icon: <PeopleOutlined /> },
        { key: 'photos', label: 'Photos', icon: <PhotoLibraryOutlined /> },
    ];

    const userFilterFields = [
        { key: 'id', label: 'ID', type: 'number' },
        { key: 'email', label: 'Email' },
        { key: 'username', label: 'Username' },
        { key: 'from', label: 'From', type: 'date' },
        { key: 'to', label: 'To', type: 'date' },
    ];

    const photoFilterFields = [
        { key: 'id', label: 'ID', type: 'number' },
        { key: 'authorEmail', label: 'Author email' },
        { key: 'authorUsername', label: 'Author username' },
        { key: 'from', label: 'From', type: 'date' },
        { key: 'to', label: 'To', type: 'date' },
    ];

    const sidebarW = expanded ? SIDEBAR_W : COLLAPSED_W;

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <Navbar />

            <Box sx={{ display: 'flex', flex: 1 }}>

                {/* ── Sidebar ── */}
                <Drawer
                    variant="permanent"
                    sx={{
                        width: sidebarW,
                        flexShrink: 0,
                        transition: 'width .2s',
                        '& .MuiDrawer-paper': {
                            width: sidebarW,
                            transition: 'width .2s',
                            overflowX: 'hidden',
                            position: 'relative',
                            border: 'none',
                            borderRight: '1px solid',
                            borderColor: 'divider',
                        },
                    }}
                >
                    <List disablePadding>
                        {navItems.map(item => (
                            <Tooltip key={item.key} title={expanded ? '' : item.label} placement="right">
                                <ListItem disablePadding>
                                    <ListItemButton
                                        selected={section === item.key}
                                        onClick={() => setSection(item.key as Section)}
                                        sx={{ px: 2, py: 1.5 }}
                                    >
                                        <ListItemIcon sx={{ minWidth: 36 }}>{item.icon}</ListItemIcon>
                                        {expanded && <ListItemText primary={item.label} />}
                                    </ListItemButton>
                                </ListItem>
                            </Tooltip>
                        ))}
                    </List>

                    <Divider />

                    {/* Toggle button */}
                    <List disablePadding sx={{ mt: 'auto' }}>
                        <ListItem disablePadding>
                            <ListItemButton onClick={() => setExpanded(p => !p)} sx={{ px: 2, py: 1.5 }}>
                                <ListItemIcon sx={{ minWidth: 36 }}>
                                    {expanded ? <ChevronLeftOutlined /> : <ChevronRightOutlined />}
                                </ListItemIcon>
                                {expanded && <ListItemText primary="Collapse" />}
                            </ListItemButton>
                        </ListItem>
                    </List>
                </Drawer>

                {/* ── Content ── */}
                <Box sx={{ flex: 1, p: 3, overflow: 'auto' }}>

                    {/* Dashboard */}
                    {section === 'dashboard' && (
                        <Box>
                            <Typography variant="h6" fontWeight={700} mb={3}>Dashboard</Typography>
                            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                                <StatCard label="Total users" value={users.length} />
                                <StatCard label="Total photos" value={photos.length} />
                                <StatCard label="Published" value={published} />
                                <StatCard label="Archived" value={unpublished} />
                            </Stack>
                        </Box>
                    )}

                    {/* Users */}
                    {section === 'users' && (
                        <Box>
                            <Typography variant="h6" fontWeight={700} mb={2}>Users</Typography>
                            <FilterBar fields={userFilterFields} onSearch={setUserParams} />
                            <DataGrid
                                rows={users}
                                columns={userCols}
                                autoHeight
                                pageSizeOptions={[10, 25, 50]}
                                initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
                                disableRowSelectionOnClick
                                sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2 }}
                            />
                        </Box>
                    )}

                    {/* Photos */}
                    {section === 'photos' && (
                        <Box>
                            <Typography variant="h6" fontWeight={700} mb={2}>Photos</Typography>
                            <FilterBar fields={photoFilterFields} onSearch={setPhotoParams} />
                            <DataGrid
                                rows={photos}
                                columns={photoCols}
                                autoHeight
                                pageSizeOptions={[10, 25, 50]}
                                initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
                                disableRowSelectionOnClick
                                sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2 }}
                            />
                        </Box>
                    )}
                </Box>
            </Box>

            <PhotoPreview photo={previewPhoto} onClose={() => setPreviewPhoto(null)} />
        </Box>
    );
}
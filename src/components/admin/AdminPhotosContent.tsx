'use client';
// Extracted from page.tsx to separate client component
// This component contains DataGrid with renderCell functions that cannot be serialized during prerendering
// The parent page uses dynamic import with force-dynamic to prevent prerendering and allow these functions

import { Box, Typography, Stack, IconButton, Chip, Tooltip } from '@mui/material';
import { DeleteOutlined, VisibilityOutlined, VisibilityOffOutlined } from '@mui/icons-material';
import { DataGrid, GridColDef, GridRenderCellParams } from '@mui/x-data-grid';
import { useState, useCallback, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { photosApi } from '@/lib/api/photos.api';
import { FilterBar } from '@/components/admin/FilterBar';
import { PhotoPreview } from '@/components/admin/PhotoPreview';
import { format } from 'date-fns';

const filterFields = [
    { key: 'id', label: 'ID', type: 'number' },
    { key: 'authorEmail', label: 'Author email' },
    { key: 'authorUsername', label: 'Author username' },
    { key: 'from', label: 'From', type: 'date' },
    { key: 'to', label: 'To', type: 'date' },
];

export function AdminPhotosContent() {
    const [params, setParams] = useState({});
    const [previewPhoto, setPreviewPhoto] = useState<any | null>(null);
    const qc = useQueryClient();

    const { data: photos = [] } = useQuery({
        queryKey: ['photos', 'admin', params],
        queryFn: () => photosApi.getAll(params),
    });

    const updatePhoto = useMutation({
        mutationFn: ({ id, data }: any) => photosApi.update(id, data),
        onSuccess: () => qc.invalidateQueries({ queryKey: ['photos'] }),
    });

    const deletePhoto = useMutation({
        mutationFn: photosApi.remove,
        onSuccess: () => qc.invalidateQueries({ queryKey: ['photos'] }),
    });

    const handlePreview = useCallback((row: any) => setPreviewPhoto(row), []);
    const handleTogglePublish = useCallback(
        (row: any) => updatePhoto.mutate({ id: row.id, data: { isPublished: !row.isPublished } }),
        [updatePhoto]
    );
    const handleDelete = useCallback(
        (id: number) => deletePhoto.mutate(id),
        [deletePhoto]
    );

    const columns: GridColDef[] = useMemo(() => [
        { field: 'id', headerName: 'ID', width: 70 },
        { field: 'title', headerName: 'Title', flex: 1 },
        {
            field: 'author', headerName: 'Author', width: 140,
            renderCell: (p: GridRenderCellParams) => p.value?.username ?? '—',
        },
        {
            field: 'isPublished', headerName: 'Status', width: 120,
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
            renderCell: (p: GridRenderCellParams) =>
                format(new Date(p.value), 'MMM d, yyyy'),
        },
        {
            field: 'actions', headerName: 'Actions', width: 140, sortable: false,
            renderCell: (p: GridRenderCellParams) => (
                <Box sx={{ display: 'flex', alignItems: 'center', height: '100%' }}>
                    <Stack direction="row">
                        <Tooltip title="Preview">
                            <IconButton size="small" onClick={() => handlePreview(p.row)}>
                                <VisibilityOutlined fontSize="small" />
                            </IconButton>
                        </Tooltip>
                        <Tooltip title={p.row.isPublished ? 'Unpublish' : 'Publish'}>
                            <IconButton size="small" onClick={() => handleTogglePublish(p.row)}>
                                {p.row.isPublished
                                    ? <VisibilityOffOutlined fontSize="small" />
                                    : <VisibilityOutlined fontSize="small" />}
                            </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete">
                            <IconButton size="small" color="error" onClick={() => handleDelete(p.row.id)}>
                                <DeleteOutlined fontSize="small" />
                            </IconButton>
                        </Tooltip>
                    </Stack>
                </Box>
            ),
        },
    ], [handlePreview, handleTogglePublish, handleDelete]);

    return (
        <Box>
            <Typography variant="h6" fontWeight={700} mb={2}>Photos</Typography>
            <FilterBar fields={filterFields} onSearch={setParams} />
            <DataGrid
                rows={photos}
                columns={columns}
                autoHeight
                pageSizeOptions={[10, 25, 50]}
                initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
                disableRowSelectionOnClick
                sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2 }}
            />
            <PhotoPreview photo={previewPhoto} onClose={() => setPreviewPhoto(null)} />
        </Box>
    );
}

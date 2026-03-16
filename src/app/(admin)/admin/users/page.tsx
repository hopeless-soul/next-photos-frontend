'use client';
import { Box, Typography, Stack, IconButton, Chip, Avatar, Tooltip } from '@mui/material';
import { PeopleOutlined, DeleteOutlined, VisibilityOutlined, VisibilityOffOutlined } from '@mui/icons-material';
import { DataGrid, GridColDef, GridRenderCellParams } from '@mui/x-data-grid';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { usersApi } from '@/lib/api/users.api';
import { FilterBar } from '@/components/admin/FilterBar';
import { format } from 'date-fns';
import { EditOutlined } from '@mui/icons-material';
import { useRouter } from 'next/navigation';

const filterFields = [
    { key: 'id', label: 'ID', type: 'number' },
    { key: 'email', label: 'Email' },
    { key: 'username', label: 'Username' },
    {
        key: 'role', label: 'Role', type: 'select',
        options: [
            { value: 'user', label: 'User' },
            { value: 'admin', label: 'Admin' },
        ],
    },
    { key: 'from', label: 'From', type: 'date' },
    { key: 'to', label: 'To', type: 'date' },
];


export default function AdminUsersPage() {
    const [params, setParams] = useState({});
    const qc = useQueryClient();

    const router = useRouter();

    const { data: users = [] } = useQuery({
        queryKey: ['users', params],
        queryFn: () => usersApi.getAll(params),
    });

    const updateUser = useMutation({
        mutationFn: ({ id, data }: any) => usersApi.update(id, data),
        onSuccess: () => qc.invalidateQueries({ queryKey: ['users'] }),
    });

    const deleteUser = useMutation({
        mutationFn: usersApi.remove,
        onSuccess: () => qc.invalidateQueries({ queryKey: ['users'] }),
    });

    const columns: GridColDef[] = [
        { field: 'id', headerName: 'ID', width: 70 },
        {
            field: 'username', headerName: 'Username', flex: 1,
            renderCell: (p: GridRenderCellParams) => (
                <Box
                    component="a"
                    href={`/profile/u/${p.value}`}
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        textDecoration: "none",
                        color: "inherit"
                    }}>
                    <Avatar sx={{ width: 24, height: 24, fontSize: 11, bgcolor: 'primary.main' }}>
                        {p.value?.[0]?.toUpperCase()}
                    </Avatar>
                    {p.value}
                </Box>
            ),
        },
        { field: 'email', headerName: 'Email', flex: 1 },
        {
            field: 'roles', headerName: 'Roles', width: 150,
            renderCell: (p: GridRenderCellParams) => (
                <Box sx={{
                    display: 'flex',
                    alignItems: 'center',
                    height: '100%',
                    gap: 0.5,
                }}>
                    {p.value?.map((r: string) => (
                        <Chip key={r} label={r} size="small" color={r === 'admin' ? 'warning' : 'default'} />
                    ))}
                </Box>
            ),
        },
        {
            field: 'isActive', headerName: 'Active', width: 100,
            renderCell: (p: GridRenderCellParams) => (
                <Chip label={p.value ? 'Active' : 'Inactive'} size="small" color={p.value ? 'success' : 'error'} />
            ),
        },
        {
            field: 'createdAt', headerName: 'Joined', width: 120,
            renderCell: (p: GridRenderCellParams) => format(new Date(p.value), 'MMM d, yyyy'),
        },
        {
            field: 'actions', headerName: 'Actions', width: 130, sortable: false,
            renderCell: (p: GridRenderCellParams) => (
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        height: '100%',
                    }}
                >
                    <Stack direction="row">
                        <Tooltip title="Edit">
                            <IconButton size="small" onClick={() => router.push(`/admin/users/${p.row.id}`)}>
                                <EditOutlined fontSize="small" />
                            </IconButton>
                        </Tooltip>
                        <Tooltip title={p.row.isActive ? 'Deactivate' : 'Activate'}>
                            <IconButton size="small" onClick={() => updateUser.mutate({ id: p.row.id, data: { isActive: !p.row.isActive } })}>
                                {p.row.isActive ? <VisibilityOffOutlined fontSize="small" /> : <VisibilityOutlined fontSize="small" />}
                            </IconButton>
                        </Tooltip>
                        <Tooltip title="Toggle admin">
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
                </Box>
            ),
        },
    ];

    return (
        <Box>
            <Typography variant="h6" fontWeight={700} mb={2}>Users</Typography>
            <FilterBar fields={filterFields} onSearch={setParams} />
            <DataGrid
                rows={users} columns={columns} autoHeight
                pageSizeOptions={[10, 25, 50]}
                initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
                disableRowSelectionOnClick
                sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2 }}
            />
        </Box>
    );
}
'use client';
import { Box, Typography, Stack, Paper } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { usersApi } from '@/lib/api/users.api';
import { photosApi } from '@/lib/api/photos.api';

function StatCard({ label, value }: { label: string; value: number }) {
    return (
        <Paper variant="outlined" sx={{ p: 3, flex: 1, borderRadius: 2, textAlign: 'center' }}>
            <Typography variant="h4" fontWeight={700}>{value}</Typography>
            <Typography variant="body2" color="text.secondary" mt={0.5}>{label}</Typography>
        </Paper>
    );
}

export default function AdminDashboard() {
    const { data: users = [] } = useQuery({ queryKey: ['users', {}], queryFn: () => usersApi.getAll() });
    const { data: photos = [] } = useQuery({ queryKey: ['photos', 'admin', {}], queryFn: () => photosApi.getAll({}) });

    const published = photos.filter((p: any) => p.isPublished).length;
    const unpublished = photos.length - published;

    return (
        <Box>
            <Typography variant="h6" fontWeight={700} mb={3}>Dashboard</Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <StatCard label="Total users" value={users.length} />
                <StatCard label="Total photos" value={photos.length} />
                <StatCard label="Published" value={published} />
                <StatCard label="Archived" value={unpublished} />
            </Stack>
        </Box>
    );
}
'use client';
import { Box, Typography, Stack, Paper } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { usersApi } from '@/lib/api/users.api';
import { photosApi } from '@/lib/api/photos.api';
import { BarChart } from '@mui/x-charts/BarChart';

function StatCard({ label, value }: { label: string; value: number }) {
    return (
        <Paper variant="outlined" sx={{ p: 3, flex: 1, borderRadius: 2, textAlign: 'center' }}>
            <Typography variant="h4" fontWeight={700}>{value}</Typography>
            <Typography variant="body2" color="text.secondary" mt={0.5}>{label}</Typography>
        </Paper>
    );
}

export default function AdminDashboard() {
    const { data: users = [] } = useQuery({
        queryKey: ['users', {}],
        queryFn: () => usersApi.getAll(),
    });

    const { data: photos = [] } = useQuery({
        queryKey: ['photos', 'admin', {}],
        queryFn: () => photosApi.getAll({}),
    });

    const { data: dailyStats = [] } = useQuery({
        queryKey: ['photos', 'stats', 'daily'],
        queryFn: () => photosApi.getDailyStats(),
    });

    const published = photos.filter((p: any) => p.isPublished).length;
    const unpublished = photos.length - published;

    const chartDates = dailyStats.map(s => s.date);
    const chartCounts = dailyStats.map(s => s.count);

    return (
        <Box>
            <Typography variant="h6" fontWeight={700} mb={3}>Dashboard</Typography>

            {/* ── stat cards ── */}
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} mb={3}>
                <StatCard label="Total users" value={users.length} />
                <StatCard label="Total photos" value={photos.length} />
                <StatCard label="Published" value={published} />
                <StatCard label="Archived" value={unpublished} />
            </Stack>

            {/* ── chart ── */}
            <Paper variant="outlined" sx={{ p: 3, borderRadius: 2 }}>
                <Typography variant="subtitle2" fontWeight={700} mb={2}
                    color="text.secondary" textTransform="uppercase" letterSpacing={0.5}>
                    Posts over last 10 days
                </Typography>
                <BarChart
                    height={280}
                    series={[{ data: chartCounts, label: 'Posts', color: '#1976d2' }]}
                    xAxis={[{
                        data: chartDates,
                        scaleType: 'band',
                        tickLabelStyle: { fontSize: 12 },
                    }]}
                    yAxis={[{
                        tickMinStep: 1,
                    }]}
                    margin={{ left: 40, right: 20, top: 20, bottom: 30 }}
                    slotProps={{ legend: { hidden: true } }}
                />
            </Paper>
        </Box>
    );
}
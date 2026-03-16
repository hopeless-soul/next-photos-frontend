'use client';
import { Box, Typography, Stack, Paper } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { usersApi } from '@/lib/api/users.api';
import { photosApi } from '@/lib/api/photos.api';
import { LineChart } from '@mui/x-charts';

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
            <Paper
                variant="outlined"
                sx={{ p: 3, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}
            >
                <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1, mb: 3 }}>
                    <Typography variant="h5" fontWeight={700}>
                        {chartCounts.reduce((a, b) => a + b, 0)}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        posts in the last 10 days
                    </Typography>
                </Box>
                <LineChart
                    height={220}
                    series={[{
                        data: chartCounts,
                        label: 'Posts',
                        color: '#1976d2',
                        area: true,
                        showMark: false,
                        curve: 'catmullRom',
                    }]}
                    xAxis={[{
                        data: chartDates,
                        scaleType: 'band',
                        tickLabelStyle: {
                            fontSize: 11,
                            fill: '#9e9e9e',
                        },
                        disableLine: true,
                        disableTicks: true,
                    }]}
                    yAxis={[{
                        tickMinStep: 1,
                        tickLabelStyle: {
                            fontSize: 11,
                            fill: '#9e9e9e',
                        },
                        disableLine: true,
                        disableTicks: true,
                    }]}
                    margin={{ left: 30, right: 10, top: 10, bottom: 24 }}
                    slots={{ legend: () => null }}
                    sx={{
                        '& .MuiAreaElement-root': {
                            fillOpacity: 0.08,
                        },
                        '& .MuiLineElement-root': {
                            strokeWidth: 2,
                        },
                        '& .MuiChartsAxis-root .MuiChartsAxis-line': {
                            display: 'none',
                        },
                        '& .MuiChartsGrid-line': {
                            stroke: '#f0f0f0',
                            strokeDasharray: '4 4',
                        },
                    }}
                    grid={{ horizontal: true }}
                />
            </Paper>
        </Box>
    );
}
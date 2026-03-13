'use client';
import { Box, Card, CardMedia, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { photosApi } from '@/lib/api/photos.api';

export default function RecentPosts() {
    const { data: photos = [] } = useQuery({
        queryKey: ['photos', 'public'],
        queryFn: () => photosApi.getPublic(),
    });

    if (!photos.length) return null;

    return (
        <Box
            sx={{
                position: 'absolute',
                bottom: 0,
                left: '50%',
                transform: 'translateX(-50%)',
                width: '100%',
                maxWidth: 480,
                display: 'flex',
                flexDirection: 'column-reverse',
                gap: 2,
                px: 2,
                pointerEvents: 'none',
                userSelect: 'none',
            }}
        >
            {photos.map((photo) => (
                <Card
                    key={photo.id}
                    elevation={0}
                    sx={{
                        borderRadius: 3,
                        overflow: 'hidden',
                        border: '1px solid',
                        borderColor: 'divider',
                    }}
                >
                    <CardMedia
                        component="img"
                        image={photo.url}
                        alt={photo.title}
                        sx={{ height: 260, objectFit: 'cover' }}
                    />
                    <Box sx={{ px: 2, py: 1.5, bgcolor: 'background.paper' }}>
                        <Typography variant="body2" fontWeight={600} noWrap>
                            {photo.title}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" noWrap>
                            {photo.description}
                        </Typography>
                    </Box>
                </Card>
            ))}
        </Box>
    );
}
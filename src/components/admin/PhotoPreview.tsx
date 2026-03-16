'use client';
import { Dialog, DialogTitle, DialogContent, DialogActions, Box, Typography, Chip, Button } from '@mui/material';
import { format } from 'date-fns';

export function PhotoPreview({ photo, onClose }: { photo: any | null; onClose: () => void }) {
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
            <DialogActions>
                <Button onClick={onClose} color="inherit">Close</Button>
            </DialogActions>
        </Dialog>
    );
}

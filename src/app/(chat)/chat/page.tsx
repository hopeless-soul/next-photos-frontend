import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import ChatBubbleOutlineOutlined from '@mui/icons-material/ChatBubbleOutlineOutlined';

export default function ChatPage() {
    return (
        <Box
            sx={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 2,
                color: 'text.disabled',
            }}
        >
            <ChatBubbleOutlineOutlined sx={{ fontSize: 64 }} />
            <Typography variant="body1">
                Select a conversation to start chatting
            </Typography>
        </Box>
    );
}

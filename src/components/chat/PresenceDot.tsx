'use client';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useChatStore, selectOnline } from '@/store/chat.store';

interface PresenceDotProps {
  userId: string | null;
  forceValue?: boolean;
}

/**
 * Displays a small dot indicating online (green) or offline (gray) status.
 * Optionally forces a specific state via forceValue prop.
 */
export function PresenceDot({ userId, forceValue }: PresenceDotProps) {
  const storeOnline = useChatStore(selectOnline(userId ?? ''));
  const online = forceValue !== undefined ? forceValue : storeOnline;

  if (!userId) return null;

  return (
    <Box
      sx={{
        position: 'absolute',
        bottom: 0,
        right: 0,
        width: 10,
        height: 10,
        borderRadius: '50%',
        bgcolor: online ? 'success.main' : 'text.disabled',
        border: '2px solid',
        borderColor: 'background.paper',
        transition: 'background-color 0.3s',
      }}
    />
  );
}

/**
 * Displays a text label showing "Online" (green) or "Offline" (gray).
 * Optionally forces a specific state via forceValue prop.
 */
export function PresenceStatusLabel({ userId, forceValue }: PresenceDotProps) {
  const storeOnline = useChatStore(selectOnline(userId ?? ''));
  const online = forceValue !== undefined ? forceValue : storeOnline;

  return (
    <Typography
      variant="caption"
      color={online ? 'success.main' : 'text.secondary'}
      sx={{ mt: -0.5 }}
    >
      {online ? 'Online' : 'Offline'}
    </Typography>
  );
}

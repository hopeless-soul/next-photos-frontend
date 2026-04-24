'use client';

import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import type { Message } from '@/lib/chat/chat.types';

interface Props {
  message: Message;
  authorMap: Record<string, string>;
}

function getSystemMessageText(message: Message, authorMap: Record<string, string>): string {
  const { systemEvent, eventData } = message;
  const actorName = authorMap[message.author.id] || 'Someone';

  switch (systemEvent) {
    case 'participant_added': {
      const subjectName = eventData?.subject?.username || 'a user';
      return `${actorName} added ${subjectName} to the conversation`;
    }
    case 'participant_removed': {
      const subjectName = eventData?.subject?.username || 'a user';
      return `${actorName} removed ${subjectName} from the conversation`;
    }
    case 'participant_left': {
      const subjectName = eventData?.subject?.username || 'a user';
      return `${subjectName} left the conversation`;
    }
    case 'conversation_renamed': {
      const oldName = eventData?.from || 'Unnamed';
      const newName = eventData?.to || 'Unnamed';
      return `${actorName} renamed the group from "${oldName}" to "${newName}"`;
    }
    case 'conversation_avatar_changed': {
      return `${actorName} changed the group avatar`;
    }
    default:
      return 'A system event occurred';
  }
}

export default function SystemMessage({ message, authorMap }: Props) {
  const text = getSystemMessageText(message, authorMap);

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', px: 2, py: 1 }}>
      <Divider sx={{ flex: 1 }} />
      <Chip
        label={text}
        size="small"
        variant="outlined"
        sx={{
          mx: 1,
          fontSize: '0.75rem',
          height: 24,
          '& .MuiChip-label': {
            px: 1,
            fontStyle: 'italic',
          },
        }}
      />
      <Divider sx={{ flex: 1 }} />
    </Box>
  );
}

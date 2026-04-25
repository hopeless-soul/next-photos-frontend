'use client';

import { useState, useRef, useCallback } from 'react';
import Box from '@mui/material/Box';
import Tooltip from '@mui/material/Tooltip';
import Popper from '@mui/material/Popper';
import Paper from '@mui/material/Paper';
import Autocomplete from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';
import Avatar from '@mui/material/Avatar';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import ClickAwayListener from '@mui/material/ClickAwayListener';
import SearchOutlined from '@mui/icons-material/SearchOutlined';
import PersonOutlined from '@mui/icons-material/PersonOutlined';
import ChatBubbleOutlineOutlined from '@mui/icons-material/ChatBubbleOutlineOutlined';
import SettingsOutlined from '@mui/icons-material/SettingsOutlined';
import { useRouter } from 'next/navigation';
import { usersApi } from '@/lib/api/users.api';
import type { User } from '@/lib/api/users.api';

const ICON_PX = 20;
const GAP = 28;

const iconBtn = {
  opacity: 0.28,
  color: 'white',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  p: '7px',
  borderRadius: '50%',
  transition: 'opacity 0.18s ease, filter 0.18s ease',
  '&:hover': {
    opacity: 1,
    filter: 'drop-shadow(0 0 7px rgba(255,255,255,0.55))',
  },
} as const;

export default function FeedSidenav() {
  const router = useRouter();

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [searching, setSearching] = useState(false);

  const anchorRef = useRef<HTMLDivElement | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const runSearch = useCallback((q: string) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (q.length < 2) { setSearchResults([]); return; }
    debounceRef.current = setTimeout(async () => {
      setSearching(true);
      try { setSearchResults(await usersApi.search(q)); }
      catch { setSearchResults([]); }
      finally { setSearching(false); }
    }, 300);
  }, []);

  function closeSearch() {
    setSearchOpen(false);
    setSearchQuery('');
    setSearchResults([]);
  }

  return (
    <>
      <Box
        sx={{
          position: 'fixed',
          left: 20,
          top: '50%',
          transform: 'translateY(-50%)',
          zIndex: 1100,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: `${GAP}px`,
        }}
      >
        <Tooltip title="Search users" placement="right" arrow>
          <Box ref={anchorRef} sx={iconBtn} onClick={() => {router.push('/search')}}>
            <SearchOutlined sx={{ fontSize: ICON_PX }} />
          </Box>
        </Tooltip>

        <Tooltip title="My profile" placement="right" arrow>
          <Box sx={iconBtn} onClick={() => router.push('/profile')}>
            <PersonOutlined sx={{ fontSize: ICON_PX }} />
          </Box>
        </Tooltip>

        <Tooltip title="Chat" placement="right" arrow>
          <Box sx={iconBtn} onClick={() => router.push('/chat')}>
            <ChatBubbleOutlineOutlined sx={{ fontSize: ICON_PX }} />
          </Box>
        </Tooltip>

        <Tooltip title="Settings" placement="right" arrow>
          <Box sx={iconBtn} onClick={() => router.push('/settings')}>
            <SettingsOutlined sx={{ fontSize: ICON_PX }} />
          </Box>
        </Tooltip>
      </Box>

      <Popper
        open={searchOpen}
        anchorEl={anchorRef.current}
        placement="right-start"
        modifiers={[{ name: 'offset', options: { offset: [0, 10] } }]}
        sx={{ zIndex: 1300 }}
      >
        <ClickAwayListener onClickAway={closeSearch}>
          <Paper
            elevation={10}
            sx={{
              width: 240,
              p: 1,
              bgcolor: 'background.paper',
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 2,
            }}
          >
            <Autocomplete
              options={searchResults}
              loading={searching}
              inputValue={searchQuery}
              value={null}
              onInputChange={(_, v) => { setSearchQuery(v); runSearch(v); }}
              onChange={(_, u) => {
                if (u) { router.push(`/profile/u/${u.username}`); closeSearch(); }
              }}
              getOptionLabel={(u) => u.username}
              isOptionEqualToValue={(a, b) => a.id === b.id}
              filterOptions={(x) => x}
              noOptionsText={searchQuery.length < 2 ? 'Type at least 2 characters' : 'No users found'}
              renderOption={(props, u) => (
                <Box component="li" {...props} sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                  <Avatar sx={{ width: 22, height: 22, fontSize: '0.6rem' }}>
                    {u.username.slice(0, 2).toUpperCase()}
                  </Avatar>
                  <Typography variant="body2">{u.username}</Typography>
                </Box>
              )}
              renderInput={(params) => (
                <TextField
                  {...params}
                  autoFocus
                  size="small"
                  placeholder="Search users…"
                  slotProps={{
                    input: {
                      ...params.InputProps,
                      endAdornment: (
                        <>
                          {searching && <CircularProgress size={14} />}
                          {params.InputProps.endAdornment}
                        </>
                      ),
                    },
                  }}
                />
              )}
            />
          </Paper>
        </ClickAwayListener>
      </Popper>
    </>
  );
}

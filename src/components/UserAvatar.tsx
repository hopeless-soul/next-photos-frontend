'use client';
import { Avatar } from '@mui/material';
import type { SxProps } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { usersApi } from '@/lib/api/users.api';

interface UserAvatarProps {
    username?: string;
    /** Pass if already known from the parent response — skips the profile fetch. */
    avatarUrl?: string | null;
    size?: number;
    sx?: SxProps;
    fontSize?: number | string;
    fontWeight?: number;
}

/**
 * Renders a MUI Avatar for a user.
 *
 * - If `avatarUrl` is a non-null string it is used directly (no extra fetch).
 * - If `avatarUrl` is `undefined` (not known from the parent payload) the
 *   public profile is fetched by username to obtain it.
 * - If `avatarUrl` is `null` (backend confirmed no avatar) no fetch is made.
 * - Falls back to the first letter of `username` whenever `src` is absent.
 *
 * React Query caches the profile fetch per username, so repeated renders of
 * the same user across the page cost only one network request.
 */
export default function UserAvatar({
    username,
    avatarUrl,
    size = 32,
    sx,
    fontSize,
    fontWeight = 700,
}: UserAvatarProps) {
    const shouldFetch = !!username && avatarUrl === undefined;

    const { data: profile } = useQuery({
        queryKey: ['public-profile', username],
        queryFn: () => usersApi.getPublicProfile(username!),
        enabled: shouldFetch,
        staleTime: 5 * 60_000,
    });

    const src = avatarUrl !== undefined ? (avatarUrl ?? undefined) : (profile?.avatarUrl ?? undefined);

    return (
        <Avatar
            src={src}
            sx={{
                width: size,
                height: size,
                bgcolor: 'primary.main',
                fontSize: fontSize ?? size * 0.44,
                fontWeight,
                ...sx,
            }}
        >
            {username?.[0]?.toUpperCase()}
        </Avatar>
    );
}

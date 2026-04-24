'use client';
import { Avatar } from '@mui/material';
import type { SxProps } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { usersApi } from '@/lib/api/users.api';

interface UserAvatarProps {
    username?: string;
    /** Pass if already known from the parent response — skips the profile fetch.
     *  Pass `null` to explicitly skip fetching (user has no avatar).
     *  Omit (undefined) to let this component fetch the profile itself. */
    avatarUrl?: string | null;
    /** Override the letter shown when no image is available.
     *  Useful when username is unavailable but a display name is known. */
    letter?: string;
    size?: number;
    sx?: SxProps;
    fontSize?: number | string;
    fontWeight?: number;
    bgcolor?: string;
}

/**
 * Renders a user avatar.
 *
 * - If `avatarUrl` is a non-null string → uses it as `src` directly.
 * - If `avatarUrl` is `undefined` (not known) → fetches `/users/public/:username`
 *   to obtain it. React Query caches per username so each user costs one request.
 * - If `avatarUrl` is `null` (no avatar) → no fetch, shows initials.
 * - Always falls back to the first letter of `username`.
 */
export default function UserAvatar({
    username,
    avatarUrl,
    letter,
    size = 32,
    sx,
    fontSize,
    fontWeight = 700,
    bgcolor
}: UserAvatarProps) {
    const { data: profile } = useQuery({
        queryKey: ['public-profile', username],
        queryFn: () => usersApi.getPublicProfile(username!),
        enabled: !!username && avatarUrl === undefined,
        staleTime: 5 * 60_000,
    });

    const src = avatarUrl !== undefined
        ? (avatarUrl ?? undefined)
        : (profile?.avatarUrl ?? undefined);

    return (
        <Avatar
            src={src}
            sx={{
                width: size,
                height: size,
                bgcolor: bgcolor ?? 'primary.main',
                fontSize: fontSize ?? Math.round(size * 0.44),
                fontWeight,
                ...sx,
            }}
        >
            {letter ?? username?.[0]?.toUpperCase()}
        </Avatar>
    );
}

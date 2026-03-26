'use client';
import {
    Box, Typography, Paper, Stack, TextField,
    Button, Alert, Divider, Avatar, Tooltip,
} from '@mui/material';
import { useForm } from 'react-hook-form';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { usersApi } from '@/lib/api/users.api';
import { useAuthStore } from '@/store/auth.store';
import Navbar from '@/components/layout/navbar';
import { useState } from 'react';
import { LockOutlined, PersonOutlined, ImageOutlined } from '@mui/icons-material';

function Section({
    title, icon, children,
}: {
    title: string;
    icon: React.ReactNode;
    children: React.ReactNode;
}) {
    return (
        <Paper variant="outlined" sx={{ p: 3, borderRadius: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2.5 }}>
                <Box sx={{ color: 'text.secondary', display: 'flex' }}>{icon}</Box>
                <Typography
                    variant="subtitle2"
                    fontWeight={700}
                    color="text.secondary"
                    textTransform="uppercase"
                    letterSpacing={0.5}
                >
                    {title}
                </Typography>
            </Box>
            {children}
        </Paper>
    );
}

export default function SettingsPage() {
    const { user, setAuth, token } = useAuthStore();
    const qc = useQueryClient();

    const { data: me } = useQuery({
        queryKey: ['me'],
        queryFn: () => usersApi.getMe(),
        enabled: !!token,
    });

    const updateMe = useMutation({
        mutationFn: (data: any) => usersApi.updateMe(data),
        onSuccess: (updated) => {
            qc.invalidateQueries({ queryKey: ['me'] });
            if (token) setAuth({ ...updated, id: updated.id }, token);
        },
    });

    // ── profile form ──────────────────────────────────────────────────────────

    const [profileError, setProfileError] = useState<string | null>(null);
    const [profileSuccess, setProfileSuccess] = useState(false);

    const {
        register: regProfile,
        handleSubmit: handleProfile,
        formState: { errors: profileErrors, isDirty: profileDirty },
    } = useForm({
        values: me
            ? {
                username: me.username,
                email: me.email,
            }
            : undefined,
    });

    const onProfileSubmit = (data: any) => {
        setProfileError(null);
        setProfileSuccess(false);

        updateMe.mutate(data, {
            onSuccess: () => setProfileSuccess(true),
            onError: (err: any) => {
                const msg = err?.response?.data?.message;
                setProfileError(
                    Array.isArray(msg) ? msg.join(' · ') : msg ?? 'Update failed'
                );
            },
        });
    };

    // ── password form ─────────────────────────────────────────────────────────

    const [passwordError, setPasswordError] = useState<string | null>(null);
    const [passwordSuccess, setPasswordSuccess] = useState(false);

    const {
        register: regPassword,
        handleSubmit: handlePassword,
        reset: resetPassword,
        watch,
        formState: { errors: passwordErrors, isDirty: passwordDirty },
    } = useForm({
        defaultValues: { password: '', confirmPassword: '' },
    });

    const onPasswordSubmit = (data: any) => {
        setPasswordError(null);
        setPasswordSuccess(false);

        updateMe.mutate(
            { password: data.password },
            {
                onSuccess: () => {
                    setPasswordSuccess(true);
                    resetPassword();
                },
                onError: (err: any) => {
                    const msg = err?.response?.data?.message;
                    setPasswordError(
                        Array.isArray(msg) ? msg.join(' · ') : msg ?? 'Update failed'
                    );
                },
            }
        );
    };

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <Navbar />

            <Box
                sx={{
                    maxWidth: 600,
                    mx: 'auto',
                    width: '100%',
                    px: 2,
                    pt: 6,
                    pb: 8,
                }}
            >
                <Box sx={{ mb: 4 }}>
                    <Typography variant="h6" fontWeight={700}>
                        Settings
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Manage your account preferences
                    </Typography>
                </Box>

                <Stack spacing={3}>

                    <Section title="Avatar" icon={<ImageOutlined fontSize="small" />}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Avatar
                                sx={{
                                    width: 64,
                                    height: 64,
                                    bgcolor: 'primary.main',
                                    fontSize: 28,
                                    fontWeight: 700,
                                }}
                            >
                                {user?.username?.[0]?.toUpperCase()}
                            </Avatar>

                            <Box>
                                <Tooltip title="Coming soon">
                                    <span>
                                        <TextField
                                            label="Avatar URL"
                                            size="small"
                                            disabled
                                            placeholder="https://example.com/avatar.jpg"
                                            sx={{ width: 320 }}
                                        />
                                    </span>
                                </Tooltip>

                                <Typography
                                    variant="caption"
                                    color="text.disabled"
                                    display="block"
                                    mt={0.5}
                                >
                                    Avatar editing is coming soon.
                                </Typography>
                            </Box>
                        </Box>
                    </Section>

                    <Section title="Profile" icon={<PersonOutlined fontSize="small" />}>
                        <Box component="form" onSubmit={handleProfile(onProfileSubmit)}>
                            <Stack spacing={2}>
                                <TextField
                                    label="Username"
                                    size="small"
                                    fullWidth
                                    error={!!profileErrors.username}
                                    helperText={profileErrors.username?.message as string}
                                    {...regProfile('username', {
                                        required: 'Username is required',
                                        value: ' ',
                                        maxLength: {
                                            value: 50,
                                            message: 'Max 50 characters',
                                        },
                                    })}
                                />

                                <TextField
                                    label="Email"
                                    size="small"
                                    fullWidth
                                    error={!!profileErrors.email}
                                    helperText={profileErrors.email?.message as string}
                                    {...regProfile('email', {
                                        required: 'Email is required',
                                        value: ' ',
                                        pattern: {
                                            value: /^\S+@\S+\.\S+$/,
                                            message: 'Invalid email',
                                        },
                                        maxLength: {
                                            value: 100,
                                            message: 'Max 100 characters',
                                        },
                                    })}
                                />

                                <Divider />

                                <Tooltip title="Coming soon">
                                    <span>
                                        <TextField
                                            label="Bio"
                                            size="small"
                                            fullWidth
                                            multiline
                                            rows={3}
                                            disabled
                                            placeholder="Tell something about yourself…"
                                            helperText="Bio editing is coming soon."
                                        />
                                    </span>
                                </Tooltip>
                            </Stack>

                            {profileError && (
                                <Alert
                                    severity="error"
                                    sx={{ mt: 2 }}
                                    onClose={() => setProfileError(null)}
                                >
                                    {profileError}
                                </Alert>
                            )}

                            {profileSuccess && (
                                <Alert
                                    severity="success"
                                    sx={{ mt: 2 }}
                                    onClose={() => setProfileSuccess(false)}
                                >
                                    Profile updated successfully.
                                </Alert>
                            )}

                            <Box
                                sx={{
                                    mt: 2,
                                    display: 'flex',
                                    justifyContent: 'flex-end',
                                }}
                            >
                                <Button
                                    type="submit"
                                    variant="contained"
                                    size="small"
                                    disableElevation
                                    disabled={!profileDirty || updateMe.isPending}
                                    loading={updateMe.isPending}
                                >
                                    Save changes
                                </Button>
                            </Box>
                        </Box>
                    </Section>

                    <Section title="Password" icon={<LockOutlined fontSize="small" />}>
                        <Box component="form" onSubmit={handlePassword(onPasswordSubmit)}>
                            <Stack spacing={2}>
                                <TextField
                                    label="New password"
                                    type="password"
                                    size="small"
                                    fullWidth
                                    slotProps={{ inputLabel: { shrink: true } }}
                                    error={!!passwordErrors.password}
                                    helperText={passwordErrors.password?.message as string}
                                    {...regPassword('password', {
                                        required: 'Password is required',
                                        minLength: {
                                            value: 8,
                                            message: 'Minimum 8 characters',
                                        },
                                    })}
                                />

                                <TextField
                                    label="Confirm new password"
                                    type="password"
                                    size="small"
                                    fullWidth
                                    slotProps={{ inputLabel: { shrink: true } }}
                                    error={!!passwordErrors.confirmPassword}
                                    helperText={
                                        passwordErrors.confirmPassword?.message as string
                                    }
                                    {...regPassword('confirmPassword', {
                                        required: 'Please confirm your password',
                                        validate: (val) =>
                                            val === watch('password') ||
                                            'Passwords do not match',
                                    })}
                                />
                            </Stack>

                            {passwordError && (
                                <Alert
                                    severity="error"
                                    sx={{ mt: 2 }}
                                    onClose={() => setPasswordError(null)}
                                >
                                    {passwordError}
                                </Alert>
                            )}

                            {passwordSuccess && (
                                <Alert
                                    severity="success"
                                    sx={{ mt: 2 }}
                                    onClose={() => setPasswordSuccess(false)}
                                >
                                    Password changed successfully.
                                </Alert>
                            )}

                            <Box
                                sx={{
                                    mt: 2,
                                    display: 'flex',
                                    justifyContent: 'flex-end',
                                }}
                            >
                                <Button
                                    type="submit"
                                    variant="contained"
                                    size="small"
                                    disableElevation
                                    disabled={!passwordDirty || updateMe.isPending}
                                    loading={updateMe.isPending}
                                >
                                    Change password
                                </Button>
                            </Box>
                        </Box>
                    </Section>

                </Stack>
            </Box>
        </Box>
    );
}
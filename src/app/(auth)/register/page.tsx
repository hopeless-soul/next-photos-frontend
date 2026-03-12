// src/app/(auth)/register/page.tsx
'use client';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
    Box, Button, TextField, Typography,
    Container, Stack, Divider, Alert,
    InputAdornment, IconButton, Link,
    alpha, useTheme,
} from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import NextLink from 'next/link';
import { registerSchema, RegisterFormData } from '@/lib/validators/auth.schema';
import { useRegister } from '@/hooks/useAuth';

export default function RegisterPage() {
    const theme = useTheme();
    const [showPassword, setShowPassword] = useState(false);
    const { mutate: registerUser, isPending, isError, error } = useRegister();

    const { register, handleSubmit, formState: { errors } } = useForm<RegisterFormData>({
        resolver: zodResolver(registerSchema),
    });

    return (
        <Box
            sx={{
                minHeight: '100vh',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                bgcolor: 'background.default',
            }}
        >
            <Container component="main" maxWidth="xs">
                <Stack
                    sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        bgcolor: 'background.paper',
                        borderRadius: 1,
                        p: 4,
                        gap: 1,
                        border: '1px solid',
                        borderColor: alpha(theme.palette.grey[400], 0.4),
                        boxShadow: theme.shadows[4],
                    }}
                >
                    {/* Logo */}
                    <Box
                        sx={{
                            width: 40,
                            height: 40,
                            borderRadius: '50%',
                            bgcolor: 'primary.main',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            mb: 1,
                        }}
                    >
                        <Typography variant="body2" color="white" fontWeight={700}>P</Typography>
                    </Box>

                    <Typography
                        variant="h5"
                        component="h1"
                        color="textPrimary"
                        sx={{ textAlign: 'center', fontWeight: 600 }}
                    >
                        Create an account
                    </Typography>

                    <Typography variant="body2" color="textSecondary" gutterBottom textAlign="center">
                        Join Photos — it only takes a minute
                    </Typography>

                    <Box sx={{ width: '100%' }}>
                        <Divider sx={{ mt: 1, mb: 2 }} />

                        {isError && (
                            <Alert severity="error" sx={{ mb: 2 }}>
                                {(error as any)?.response?.data?.message ?? 'Registration failed'}
                            </Alert>
                        )}

                        <Box
                            component="form"
                            onSubmit={handleSubmit((data) => registerUser(data))}
                        >
                            <Stack direction="column" spacing={2} marginTop={1}>
                                <TextField
                                    label="Username"
                                    placeholder="johndoe"
                                    id="username"
                                    autoComplete="username"
                                    autoFocus
                                    fullWidth
                                    size="small"
                                    {...register('username')}
                                    error={!!errors.username}
                                    helperText={errors.username?.message}
                                />

                                <TextField
                                    label="Email"
                                    placeholder="your@email.com"
                                    id="email"
                                    type="email"
                                    autoComplete="email"
                                    fullWidth
                                    size="small"
                                    {...register('email')}
                                    error={!!errors.email}
                                    helperText={errors.email?.message}
                                />

                                <TextField
                                    label="Password"
                                    placeholder="••••••••"
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    autoComplete="new-password"
                                    fullWidth
                                    size="small"
                                    {...register('password')}
                                    error={!!errors.password}
                                    helperText={errors.password?.message ?? 'Minimum 8 characters'}
                                    InputProps={{
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton
                                                    onClick={() => setShowPassword(p => !p)}
                                                    edge="end"
                                                    size="small"
                                                    aria-label="toggle password visibility"
                                                >
                                                    {showPassword
                                                        ? <VisibilityOff fontSize="small" />
                                                        : <Visibility fontSize="small" />}
                                                </IconButton>
                                            </InputAdornment>
                                        ),
                                    }}
                                />
                            </Stack>

                            <Button
                                type="submit"
                                fullWidth
                                size="large"
                                variant="outlined"
                                disableElevation
                                color="inherit"
                                loading={isPending}
                                sx={{ mt: 3, mb: 2, textTransform: 'capitalize' }}
                            >
                                Create account
                            </Button>

                            <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                                <Typography variant="body2" color="textSecondary">
                                    Already have an account?{' '}
                                    <Link component={NextLink} href="/login" underline="hover">
                                        Sign in
                                    </Link>
                                </Typography>
                            </Box>
                        </Box>
                    </Box>
                </Stack>
            </Container>
        </Box>
    );
}
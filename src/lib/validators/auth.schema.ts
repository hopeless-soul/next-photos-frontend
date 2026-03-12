import { z } from 'zod';

export const loginSchema = z.object({
    email: z.string().email('Invalid email'),
    password: z.string().min(8, 'Minimum 8 characters'),
});

export const registerSchema = z.object({
    username: z.string().min(3, 'Minimum 3 characters').max(50, 'Maximum 50 characters'),
    email: z.string().email('Invalid email'),
    password: z.string().min(8, 'Minimum 8 characters'),
});

export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
import { z } from 'zod';

export const registerSchema = z.object({
    body: z.object({
        email: z.email(),
        password: z.string().min(6),
        full_name: z.string().min(2).max(100),
    }),
});

export const loginSchema = z.object({
    body: z.object({
        email: z.email(),
        password: z.string().min(6),
    }),
});

export const refreshSchema = z.object({
    body: z.object({
        refresh: z.string().optional()
    }).optional(),
});

export const logoutSchema = z.object({
    body: z.object({}).optional(),
});

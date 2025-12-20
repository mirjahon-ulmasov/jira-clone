import { z } from 'zod';

export const createProjectSchema = z.object({
    body: z.object({
        key: z
            .string()
            .min(2)
            .max(10)
            .regex(/^[A-Z0-9]+$/, 'Use uppercase letters/numbers only'),
        name: z.string().min(2).max(120),
    }),
});
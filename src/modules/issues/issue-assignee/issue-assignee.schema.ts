import { z } from 'zod';

export const assignUserSchema = z.object({
    body: z.object({
        userId: z.string(),
    }),
});
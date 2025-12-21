import { IssuePriority, IssueType } from '@/generated/prisma/enums';
import { z } from 'zod';

export const createIssueSchema = z.object({
    body: z.object({
        title: z.string().min(2).max(100),
        description: z.string().optional(),
        type: z.enum(IssueType),
        priority: z.enum(IssuePriority),
        columnId: z.string(),
    }),
});

export const moveIssueSchema = z.object({
    body: z.object({
        columnId: z.string(),
        position: z.number().int().min(1),
    }),
});
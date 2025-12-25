import { prisma } from '@/config/prisma.config';
import { PrismaClient } from '@/generated/prisma/client';

export class IssueCommentRepo {
    constructor(private prisma: PrismaClient) {}

    create(data: { issueId: string; authorId: string; content: string }) {
        return this.prisma.issueComment.create({ data });
    }

    list(issueId: string) {
        return this.prisma.issueComment.findMany({
            where: { issueId },
            orderBy: { createdAt: 'asc' },
            include: { author: { select: { id: true, full_name: true, email: true } } },
        });
    }
}

export const issueCommentRepo = new IssueCommentRepo(prisma)
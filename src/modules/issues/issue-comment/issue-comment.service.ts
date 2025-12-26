import { prisma } from '@/config/prisma.config';
import { PrismaClient } from '@/generated/prisma/client';
import { NotFoundError } from '@/errors/NotFoundError';
import { issueCommentRepo, IssueCommentRepo } from './issue-comment.repository';
import { io } from '@/server';

export class IssueCommentService {
    constructor(private prisma: PrismaClient, private repo: IssueCommentRepo) {}

    async addComment(data: { issueId: string; authorId: string; content: string }) {
        const issue = await this.prisma.issue.findUnique({ where: { id: data.issueId } });
        if (!issue) throw new NotFoundError('Issue not found');

        const comment = await this.repo.create(data);

        io.to(`project:${issue.projectId}`).emit('issue:commented', comment);

        return comment;
    }
}

export const issueCommentService = new IssueCommentService(prisma, issueCommentRepo);

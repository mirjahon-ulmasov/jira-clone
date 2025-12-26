import { io } from '@/server';
import { prisma } from '@/config/prisma.config';
import { ActivityType, PrismaClient } from '@/generated/prisma/client';
import { NotFoundError } from '@/errors/NotFoundError';
import { issueCommentRepo, IssueCommentRepo } from './issue-comment.repository';
import { activityService, ActivityService } from '@/modules/activity/activity.service';

export class IssueCommentService {
    constructor(
        private prisma: PrismaClient,
        private repo: IssueCommentRepo,
        private activityService: ActivityService
    ) {}

    async addComment(params: { issueId: string; authorId: string; content: string }) {
        const issue = await this.prisma.issue.findUnique({ where: { id: params.issueId } });
        if (!issue) throw new NotFoundError('Issue not found');

        const comment = await this.repo.create(params);

        await this.activityService.log({
            projectId: issue.projectId,
            actorId: params.authorId,
            type: ActivityType.ISSUE_COMMENTED,
            entityType: 'ISSUE',
            entityId: issue.id,
        });

        io.to(`project:${issue.projectId}`).emit('issue:commented', comment);

        return comment;
    }
}

export const issueCommentService = new IssueCommentService(prisma, issueCommentRepo, activityService);

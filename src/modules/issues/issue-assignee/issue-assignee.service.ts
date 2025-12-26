import { io } from '@/server';
import { prisma } from '@/config/prisma.config';
import { ActivityType, PrismaClient } from '@/generated/prisma/client';
import { IssueAssigneeRepo, issueAssigneeRepo } from './issue-assignee.repository';
import { NotFoundError } from '@/errors/NotFoundError';
import { ForbiddenError } from '@/errors/ForbiddenError';
import { activityService, ActivityService } from '@/modules/activity/activity.service';

export class IssueAssigneeService {
    constructor(
        private prisma: PrismaClient,
        private repo: IssueAssigneeRepo,
        private activityService: ActivityService
    ) {}

    async assignUser(params: { issueId: string; userId: string; actorId: string }) {
        const issue = await this.prisma.issue.findUnique({ where: { id: params.issueId } });
        if (!issue) throw new NotFoundError('Issue not found');

        // ensure user is project member
        const member = await this.prisma.projectMember.findFirst({
            where: { projectId: issue.projectId, userId: params.userId },
        });
        if (!member) throw new ForbiddenError('User is not a project member');

        const assign = await this.repo.assign(params.issueId, params.userId);

        this.activityService.log({
            projectId: issue.projectId,
            actorId: params.actorId,
            type: ActivityType.ISSUE_ASSIGNED,
            entityType: 'ISSUE',
            entityId: issue.id,
        });

        io.to(`project:${issue.projectId}`).emit('issue:assigned', assign);

        return assign;
    }

    async list(issueId: string) {
        const issue = await this.prisma.issue.findUnique({ where: { id: issueId } });
        if (!issue) throw new NotFoundError('Issue not found');

        const list = await this.repo.list(issue.id);
        return list;
    }
}

export const issueAssigneeService = new IssueAssigneeService(prisma, issueAssigneeRepo, activityService);

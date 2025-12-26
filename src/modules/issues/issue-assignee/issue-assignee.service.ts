import { PrismaClient } from '@/generated/prisma/client';
import { IssueAssigneeRepo, issueAssigneeRepo } from './issue-assignee.repository';
import { NotFoundError } from '@/errors/NotFoundError';
import { ForbiddenError } from '@/errors/ForbiddenError';
import { prisma } from '@/config/prisma.config';
import { io } from '@/server';

export class IssueAssigneeService {
    constructor(private prisma: PrismaClient, private repo: IssueAssigneeRepo) {}

    async assignUser(issueId: string, userId: string) {
        const issue = await this.prisma.issue.findUnique({ where: { id: issueId } });
        if (!issue) throw new NotFoundError('Issue not found');

        // ensure user is project member
        const member = await this.prisma.projectMember.findFirst({
            where: { projectId: issue.projectId, userId },
        });
        if (!member) throw new ForbiddenError('User is not a project member');

        const assign = await this.repo.assign(issueId, userId);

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

export const issueAssigneeService = new IssueAssigneeService(prisma, issueAssigneeRepo);

import { prisma } from '@/config/prisma.config';
import { NotFoundError } from '@/errors/NotFoundError';
import { IssuePriority, IssueType, PrismaClient } from '@/generated/prisma/client';
import { issueRepo, IssueRepo } from './issue.repository';
import { io } from '@/server';

export class IssueService {
    constructor(private prisma: PrismaClient, private issueRepo: IssueRepo) {}

    async create(params: {
        title: string;
        description?: string;
        type: IssueType;
        priority: IssuePriority;
        projectId: string;
        reporterId: string;
    }) {
        const backlogColumn = await this.prisma.column.findFirst({
            where: {
                board: { projectId: params.projectId },
                name: 'Backlog',
            },
        });
        if (!backlogColumn) throw new NotFoundError('Backlog column not found');

        const position = (await this.issueRepo.getMaxPosition(backlogColumn.id)) + 1;

        const issue = await this.issueRepo.create({
            ...params,
            columnId: backlogColumn.id,
            position,
        });

        io.to(`project:${params.projectId}`).emit("issue:created", issue);

        return issue
    }

    async moveIssue(params: { issueId: string; columnId: string; position: number }) {
        const issue = await this.prisma.$transaction(async (tx) => {
            // ❌ Dont use global prisma inside $transaction
            // const issue = await this.issueRepo.findById(params.issueId);
            const issue = await tx.issue.findUnique({ where: { id: params.issueId } });

            if (!issue) throw new NotFoundError('Issue not found');

            // 1) Close gap in source column
            await tx.issue.updateMany({
                where: {
                    columnId: issue.columnId,
                    position: { gt: issue.position },
                },
                data: { position: { decrement: 1 } },
            });

            // 2) Make space in target column
            await tx.issue.updateMany({
                where: {
                    columnId: params.columnId,
                    position: { gte: params.position },
                },
                data: { position: { increment: 1 } },
            });

            // 3) Move issue
            return tx.issue.update({
                where: { id: params.issueId },
                data: {
                    columnId: params.columnId,
                    position: params.position,
                },
            });
        });

        io.to(`project:${issue.projectId}`).emit("issue:moved", issue);

        return issue
    }
}

export const issueService = new IssueService(prisma, issueRepo);

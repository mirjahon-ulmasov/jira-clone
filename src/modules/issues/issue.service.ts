import { io } from '@/server';
import { prisma } from '@/config/prisma.config';
import { NotFoundError } from '@/errors/NotFoundError';
import { ActivityType, IssuePriority, IssueType, PrismaClient } from '@/generated/prisma/client';
import { activityService, ActivityService } from '../activity/activity.service';
import { issueRepo, IssueRepo } from './issue.repository';

export class IssueService {
    constructor(private prisma: PrismaClient, private issueRepo: IssueRepo, private activityService: ActivityService) {}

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

        await this.activityService.log({
            projectId: params.projectId,
            actorId: params.reporterId,
            type: ActivityType.ISSUE_CREATED,
            entityType: 'ISSUE',
            entityId: issue.id,
            meta: { title: issue.title },
        });

        io.to(`project:${params.projectId}`).emit('issue:created', issue);

        return issue;
    }

    async moveIssue(params: { actorId: string; issueId: string; columnId: string; position: number }) {
        let oldColumnId;

        const issue = await this.prisma.$transaction(async (tx) => {
            // 1️⃣ Load issue INSIDE transaction
            const issue = await tx.issue.findUnique({
                where: { id: params.issueId },
            });

            if (!issue) throw new NotFoundError('Issue not found');

            oldColumnId = issue.columnId;
            const oldPosition = issue.position;

            // 2️⃣ Move issue OUT of ordering temporarily (CRITICAL FIX)
            await tx.issue.update({
                where: { id: params.issueId },
                data: { position: -1 },
            });

            // 3️⃣ Close gap in source column
            await tx.issue.updateMany({
                where: {
                    columnId: oldColumnId,
                    position: { gt: oldPosition },
                },
                data: {
                    position: { decrement: 1 },
                },
            });

            // 4️⃣ Make space in target column
            await tx.issue.updateMany({
                where: {
                    columnId: params.columnId,
                    position: { gte: params.position },
                },
                data: {
                    position: { increment: 1 },
                },
            });

            // 5️⃣ Move issue to final position
            return tx.issue.update({
                where: { id: params.issueId },
                data: {
                    columnId: params.columnId,
                    position: params.position,
                },
            });
        });

        // 6️⃣ Activity log (AFTER successful transaction)
        await this.activityService.log({
            projectId: issue.projectId,
            actorId: params.actorId,
            type: ActivityType.ISSUE_MOVED,
            entityType: 'ISSUE',
            entityId: issue.id,
            meta: {
                fromColumnId: oldColumnId,
                toColumnId: issue.columnId,
            },
        });

        // 7️⃣ Realtime event (AFTER commit)
        io.to(`project:${issue.projectId}`).emit('issue:moved', {
            issueId: issue.id,
            columnId: issue.columnId,
            position: issue.position,
        });

        return issue;
    }
}

export const issueService = new IssueService(prisma, issueRepo, activityService);

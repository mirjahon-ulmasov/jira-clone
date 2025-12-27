import { prisma } from '@/config/prisma.config';
import { PrismaClient, ActivityType } from '@/generated/prisma/client';

export class ActivityRepo {
    constructor(private prisma: PrismaClient) {}

    async create(
        prisma: PrismaClient,
        data: {
            projectId: string;
            actorId: string;
            type: ActivityType;
            entityType: string;
            entityId: string;
            meta?: any;
        }
    ) {
        return prisma.activityLog.create({ data });
    }

    async listByProject(projectId: string) {
        return this.prisma.activityLog.findMany({
            where: { projectId },
            orderBy: { createdAt: 'desc' },
            include: {
                actor: { select: { id: true, email: true, full_name: true } },
            },
        });
    }
    // The main difference is that page-based pagination skips rows using offsets, 
    // while cursor-based pagination continues from a specific row, making it more reliable and scalable.
    async listByProjectPaginated(params: { projectId: string; limit: number; cursor?: string }) {
        const { projectId, limit, cursor } = params;
        const logs = await this.prisma.activityLog.findMany({
            where: { projectId },
            orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
            take: limit + 1, // fetch extra one to detec next page
            ...(cursor && {
                cursor: { id: cursor },
                skip: 1,
            }),
            include: {
                actor: {
                    select: { id: true, email: true, full_name: true },
                },
            },
        });

        const hasMore = logs.length > limit;
        const data = hasMore ? logs.slice(0, limit) : logs;

        return {
            data,
            nextCursor: hasMore ? data[data.length - 1].id : null,
            hasMore,
        };
    }

    async listByProjectPaginated2(params: { projectId: string; page: number; pageSize: number }) {
        const { projectId, page, pageSize } = params;
        const skip = (page - 1) * pageSize;

        const [data, total] = await this.prisma.$transaction([
            this.prisma.activityLog.findMany({
                where: { projectId },
                orderBy: [{ createdAt: 'desc' }],
                skip,
                take: pageSize,
            }),
            this.prisma.activityLog.count({
                where: { projectId }
            }),
        ]);

        return {
            data,
            pagination: {
                page,
                pageSize,
                total,
                totalPages: Math.ceil(total / pageSize)
            },
        };
    }
}

export const activityRepo = new ActivityRepo(prisma);

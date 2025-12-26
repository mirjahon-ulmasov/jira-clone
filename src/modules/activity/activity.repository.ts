import { prisma } from '@/config/prisma.config';
import { PrismaClient, ActivityType } from '@/generated/prisma/client';

export class ActivityRepo {
    constructor(private prisma: PrismaClient) {}

    create(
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

    listByProject(projectId: string) {
        return this.prisma.activityLog.findMany({
            where: { projectId },
            orderBy: { createdAt: 'desc' },
            include: {
                actor: { select: { id: true, email: true, full_name: true } },
            },
        });
    }
}

export const activityRepo = new ActivityRepo(prisma)
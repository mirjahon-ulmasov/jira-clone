import { PrismaClient, ActivityType } from '@/generated/prisma/client';
import { activityRepo, ActivityRepo } from './activity.repository';
import { prisma } from '@/config/prisma.config';
import { io } from '@/server';

export class ActivityService {
    constructor(private prisma: PrismaClient, private repo: ActivityRepo) {}

    async log(params: {
        projectId: string;
        actorId: string;
        type: ActivityType;
        entityType: string;
        entityId: string;
        meta?: any;
    }) {
        const activity = this.repo.create(this.prisma, params);

        io.to(`project:${params.projectId}`).emit('activity:new', activity);

        return activity;
    }
}

export const activityService = new ActivityService(prisma, activityRepo);

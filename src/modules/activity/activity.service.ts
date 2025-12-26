import { PrismaClient, ActivityType } from '@/generated/prisma/client';
import { activityRepo, ActivityRepo } from './activity.repository';
import { prisma } from '@/config/prisma.config';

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
        return this.repo.create(this.prisma, params);
    }
}

export const activityService = new ActivityService(prisma, activityRepo)
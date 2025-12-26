import { prisma } from '@/config/prisma.config';
import { BadRequestError } from '@/errors/BadRequestError';
import { ConflictError } from '@/errors/ConflictError';
import { NotFoundError } from '@/errors/NotFoundError';
import { ActivityType, PrismaClient, Role } from '@/generated/prisma/client';
import { projectRepo, ProjectRepo } from './project.repository';
import { ForbiddenError } from '@/errors/ForbiddenError';
import { activityService, ActivityService } from '../activity/activity.service';

const DEFAULT_COLUMNS = ['Backlog', 'In Progress', 'Ready for Testing', 'Done', 'On Hold', 'Cancelled'];

export class ProjectService {
    constructor(private prisma: PrismaClient, private repo: ProjectRepo, private activityService: ActivityService) {}

    async createProject(params: { userId: string; key: string; name: string }) {
        try {
            return this.prisma.$transaction(async (tx) => {
                return tx.project.create({
                    data: {
                        key: params.key.toUpperCase(),
                        name: params.name,
                        members: {
                            create: { userId: params.userId, role: Role.OWNER },
                        },
                        board: {
                            create: {
                                columns: {
                                    create: DEFAULT_COLUMNS.map((name, idx) => ({
                                        name,
                                        position: idx + 1,
                                    })),
                                },
                            },
                        },
                    },
                    include: {
                        board: { include: { columns: { orderBy: { position: 'asc' } } } },
                    },
                });
            });
        } catch (err: any) {
            if (err?.code == 'P2002') {
                throw new BadRequestError('Project key already exists');
            }
            throw err;
        }
    }

    async addMember(params: { projectId: string; actorId: string, userId: string; role: Role }) {
        if (params.role == 'OWNER') throw new ForbiddenError('Cannot assign OWNER role');

        const user = await this.prisma.user.findUnique({ where: { id: params.userId } });
        if (!user) throw new NotFoundError('User is not found');

        const member = await this.prisma.projectMember.findUnique({
            where: { projectId_userId: { projectId: params.projectId, userId: params.userId } },
        });
        if (member) throw new ConflictError('User already member of this project');

        await this.activityService.log({
            projectId: params.projectId,
            actorId: params.actorId,
            type: ActivityType.PROJECT_MEMBER_ADDED,
            entityType: 'PROJECT',
            entityId: params.projectId,
            meta: { userId: params.userId, role: params.role },
        });

        return this.repo.addMember(params);
    }
}

export const projectService = new ProjectService(prisma, projectRepo, activityService);

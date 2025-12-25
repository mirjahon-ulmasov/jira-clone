import { prisma } from '@/config/prisma.config';
import { BadRequestError } from '@/errors/BadRequestError';
import { ConflictError } from '@/errors/ConflictError';
import { NotFoundError } from '@/errors/NotFoundError';
import { PrismaClient, Role } from '@/generated/prisma/client';
import { projectRepo, ProjectRepo } from './project.repository';
import { ForbiddenError } from '@/errors/ForbiddenError';

const DEFAULT_COLUMNS = ['Backlog', 'In Progress', 'Ready for Testing', 'Done', 'On Hold', 'Cancelled'];

export class ProjectService {
    constructor(private prisma: PrismaClient, private repo: ProjectRepo) {}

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

    async addMember(data: { projectId: string; userId: string; role: Role }) {
        if (data.role == 'OWNER') throw new ForbiddenError('Cannot assign OWNER role');

        const user = await this.prisma.user.findUnique({ where: { id: data.userId } });
        if (!user) throw new NotFoundError('User is not found');

        const member = await this.prisma.projectMember.findUnique({
            where: { projectId_userId: { projectId: data.projectId, userId: data.userId } },
        });
        if (member) throw new ConflictError('User already member of this project');

        return this.repo.addMember(data);
    }
}

export const projectService = new ProjectService(prisma, projectRepo);

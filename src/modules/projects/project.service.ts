import { prisma } from '@/config/prisma.config';
import { BadRequestError } from '@/errors/BadRequestError';
import { PrismaClient, Role } from '@/generated/prisma/client';

const DEFAULT_COLUMNS = ['Backlog', 'In Progress', 'Ready for Testing', 'Done', 'On Hold', 'Cancelled'];

export class ProjectService {
    constructor(private prisma: PrismaClient) {}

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
}

export const projectService = new ProjectService(prisma);

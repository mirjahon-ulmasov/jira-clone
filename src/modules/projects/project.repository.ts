import { prisma } from '@/config/prisma.config';
import { PrismaClient } from '@/generated/prisma/client';

export class ProjectRepo {
    constructor(private prisma: PrismaClient) {}

    async findMyProjects(userId: string) {
        const projects = await this.prisma.project.findMany({
            where: { members: { some: { userId } } },
            select: {
                id: true,
                key: true,
                name: true,
                createdAt: true,
                members: {
                    where: { userId },
                    select: { role: true },
                },
            },
            orderBy: { createdAt: 'desc' },
        });

        return projects.map(({ members, ...project }) => ({
            ...project,
            role: members[0]?.role,
        }));
    }

    async findById(projectId: string) {
        return this.prisma.project.findUnique({
            where: { id: projectId },
            include: {
                board: { include: { columns: { orderBy: { position: 'asc' } } } },
                members: { include: { user: { select: { id: true, email: true, full_name: true } } } },
            },
        });
    }
}

export const projectRepo = new ProjectRepo(prisma);

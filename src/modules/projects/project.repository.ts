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
                board: {
                    include: {
                        columns: {
                            include: { issues: { include: { issueAssignees: true, issueComments: true } } },
                            orderBy: { position: 'asc' },
                        },
                    },
                },
                members: { include: { user: { select: { id: true, email: true, full_name: true } } } },
            },
        });
    }

    async addMember(data: any) {
        return this.prisma.projectMember.create({ data });
    }

    async findProjectMembers(projectId: string) {
        return this.prisma.projectMember.findMany({
            where: { projectId },
            include: {
                user: { select: { id: true, full_name: true, email: true } },
                project: { select: { key: true, name: true } },
            },
        });
    }
}

export const projectRepo = new ProjectRepo(prisma);

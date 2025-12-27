import { prisma } from '@/config/prisma.config';
import { PrismaClient } from '@/generated/prisma/client';

export class IssueRepo {
    constructor(private prisma: PrismaClient) {}

    async create(data: any) {
        return this.prisma.issue.create({ data });
    }

    async findById(id: string) {
        return this.prisma.issue.findUnique({
            where: { id },
            include: {
                reporter: { select: { id: true, email: true, full_name: true } },
                issueComments: true,
                issueAssignees: true,
            },
        });
    }

    async listByProject(projectId: string) {
        return this.prisma.issue.findMany({
            where: { projectId },
            orderBy: [{ columnId: 'asc' }, { position: 'asc' }],
        });
    }

    async getMaxPosition(columnId: string) {
        const response = await this.prisma.issue.aggregate({
            where: { columnId },
            _max: { position: true },
        });

        return response._max.position ?? 0;
    }
}

export const issueRepo = new IssueRepo(prisma);

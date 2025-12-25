import { prisma } from '@/config/prisma.config';
import { PrismaClient } from '@/generated/prisma/client';

export class IssueAssigneeRepo {
    constructor(private prisma: PrismaClient) {}

    assign(issueId: string, userId: string) {
        return this.prisma.issueAssignee.create({
            data: { issueId, userId },
        });
    }

    unassign(issueId: string, userId: string) {
        return this.prisma.issueAssignee.delete({
            where: { issueId_userId: { issueId, userId } },
        });
    }

    list(issueId: string) {
        return this.prisma.issueAssignee.findMany({
            where: { issueId },
            include: { user: { select: { id: true, full_name: true, email: true } } },
        });
    }
}

export const issueAssigneeRepo = new IssueAssigneeRepo(prisma);

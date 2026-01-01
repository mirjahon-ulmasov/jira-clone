import { prisma } from '@/config/prisma.config';
import { PrismaClient } from '@/generated/prisma/client';
import { getDownloadUrl } from '@/utils/s3.util';

export class IssueRepo {
    constructor(private prisma: PrismaClient) {}

    async create(data: any) {
        return this.prisma.issue.create({ data });
    }

    async findById(id: string) {
        const issue = await this.prisma.issue.findUnique({
            where: { id },
            include: {
                reporter: { select: { id: true, email: true, full_name: true } },
                attachments: { select: { id: true, s3Key: true } },
                issueComments: true,
                issueAssignees: true,
            },
        });

        if (issue && issue.attachments.length > 0) {
            // Use Promise.all because getDownloadUrl is async
            const attachmentsWithUrls = await Promise.all(
                issue.attachments.map(async (a) => ({
                    id: a.id,
                    // Wait for the URL to be generated
                    url: await getDownloadUrl(a.s3Key),
                }))
            );

            issue.attachments = attachmentsWithUrls as any;
        }

        return issue;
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

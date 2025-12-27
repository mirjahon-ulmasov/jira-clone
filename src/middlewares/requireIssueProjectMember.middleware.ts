import { prisma } from '@/config/prisma.config';
import { ForbiddenError } from '@/errors/ForbiddenError';
import { UnauthorizedError } from '@/errors/UnauthorizedError';
import type { Request, Response, NextFunction } from 'express';

export function requireIssueProjectMember() {
    return async (req: Request, _res: Response, next: NextFunction) => {
        if (!req.user) throw new UnauthorizedError();

        const issueId = req.params.issueId;
        if (!issueId) throw new ForbiddenError('Issue ID required');

        const issue = await prisma.issue.findUnique({
            where: { id: issueId },
            select: { projectId: true },
        });

        if (!issue) throw new ForbiddenError('Issue not found');

        const member = await prisma.projectMember.findUnique({
            where: {
                projectId_userId: {
                    projectId: issue.projectId,
                    userId: req.user.id,
                },
            },
        });

        if (!member) throw new ForbiddenError('You are not a member of this project');

        req.projectRole = member.role;
        req.projectId = issue.projectId; // ⭐ useful later

        next();
    };
}

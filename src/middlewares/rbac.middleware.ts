import type { NextFunction, Request, Response } from 'express';
import { prisma } from '@/config/prisma.config';
import { UnauthorizedError } from '@/errors/UnauthorizedError';
import { ForbiddenError } from '@/errors/ForbiddenError';
import { Role } from '@/generated/prisma/enums';

// RBAC (Role-Based Access Control)
export function requireProjectRole(allowed: Role[]) {
    return async (req: Request, _res: Response, next: NextFunction) => {
        if (!req.user) throw new UnauthorizedError();

        const projectId = (req.params.projectId || req.query.projectId) as string;
        if (!projectId) throw new ForbiddenError('Project is required');

        const member = await prisma.projectMember.findUnique({
            where: {
                // Prisma creates compound unique projectId_userId automatically 
                // because we declared @@unique([projectId, userId]).
                projectId_userId: { projectId, userId: req.user.id },
            },
        });

        if (!member) throw new ForbiddenError('You are not a member of this project');
        if (!allowed.includes(member.role)) throw new ForbiddenError('Insufficient Permission');

        req.projectRole = member.role;

        next();
    };
}

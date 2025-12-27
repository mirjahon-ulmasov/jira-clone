import { ForbiddenError } from '@/errors/ForbiddenError';
import { NextFunction, Request, Response } from 'express';
import { ROLE_PERMISSIONS } from '../utils/permission';

export function canAssignIssue() {
    return (req: Request, _res: Response, next: NextFunction) => {
        const role = req.projectRole;
        const actorId = req.user?.id;
        const targetUserId = req.body.userId as string | undefined;

        if (!role || !actorId) throw new ForbiddenError('Unauthorized');
        if (!targetUserId) throw new ForbiddenError('Missing userId');

        const permissions = ROLE_PERMISSIONS[role] ?? [];

        if (permissions.includes('ISSUE_ASSIGN')) {
            return next();
        }
        if (permissions.includes('ISSUE_SELF_ASSIGN') && actorId == targetUserId) {
            return next();
        }

        throw new ForbiddenError('Not allowed to assign other users');
    };
}

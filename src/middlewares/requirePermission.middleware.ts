import { ForbiddenError } from '@/errors/ForbiddenError';
import { NextFunction, Request, Response } from 'express';
import { Permission, ROLE_PERMISSIONS } from '../utils/permission';

export function requirePermission(permission: Permission) {
    return (req: Request, _res: Response, next: NextFunction) => {
        const role = req.projectRole;
        if (!role) throw new ForbiddenError('Project role not resolved');

        const allowed = ROLE_PERMISSIONS[role]?.includes(permission);
        if (!allowed) throw new ForbiddenError('Insufficient permission');

        next();
    };
}

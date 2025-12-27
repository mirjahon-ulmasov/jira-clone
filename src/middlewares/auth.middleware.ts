import type { NextFunction, Request, Response } from 'express';
import { UnauthorizedError } from '@/errors/UnauthorizedError';
import { verifyAccessToken } from '@/utils/token';
import { Role } from '@/generated/prisma/enums';

export type ReqUser = { id: string; email: string };

declare global {
    namespace Express {
        interface Request {
            user?: ReqUser;
            projectRole?: Role;
            projectId?: string
        }
    }
}

export function authMiddleware(req: Request, _res: Response, next: NextFunction) {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
        throw new UnauthorizedError('Missing access token');
    }

    const token = header.split(' ')[1];
    try {
        const payload = verifyAccessToken(token);
        req.user = { id: payload.sub, email: payload.email };
        next();
    } catch {
        throw new UnauthorizedError('Invalid or expired access token');
    }
}

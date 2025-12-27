import { prisma } from '@/config/prisma.config';
import { ForbiddenError } from '@/errors/ForbiddenError';
import { NotFoundError } from '@/errors/NotFoundError';
import { ROLE_PERMISSIONS } from '@/utils/permission';
import type { Request, Response, NextFunction } from 'express';

export async function canDeleteComment(req: Request, _res: Response, next: NextFunction) {
    const userId = req.user?.id;
    const role = req.projectRole;
    const commentId = req.params.commentId;

    if (!role || !userId) throw new ForbiddenError('Unauthorized');

    const comment = await prisma.issueComment.findUnique({ where: { id: commentId } });
    if (!comment) throw new NotFoundError('Comment not found');

    const permissions = ROLE_PERMISSIONS[role] ?? [];

    if (permissions.includes('COMMENT_DELETE_ANY')) {
        return next();
    }
    if (permissions.includes('COMMENT_DELETE_OWN') && comment.authorId == userId) {
        return next();
    }

    throw new ForbiddenError('You can not delete this comment');
}

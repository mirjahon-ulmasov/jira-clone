import { Request, Response } from 'express';
import { activityRepo, ActivityRepo } from './activity.repository';
import { normalizePaginationWithCursor, normalizePaginationWithPage } from '@/utils/pagination';

export class ActivityController {
    constructor(private repo: ActivityRepo) {}

    list = async (req: Request, res: Response) => {
        const logs = await this.repo.listByProject(req.params.projectId);
        res.status(200).json({ ok: true, data: logs });
    };

    listPaginated = async (req: Request, res: Response) => {
        const { projectId } = req.params;
        const { limit, cursor } = normalizePaginationWithCursor(req.query);

        const result = await this.repo.listByProjectPaginated({ projectId, limit, cursor });
        res.json({
            ok: true,
            data: result.data,
            pagination: {
                nextCursor: result.nextCursor,
                hasMore: result.hasMore,
            },
        });
    };

    listPaginated2 = async (req: Request, res: Response) => {
        const { projectId } = req.params;
        const { page, pageSize } = normalizePaginationWithPage(req.query);

        const result = await this.repo.listByProjectPaginated2({ projectId, page, pageSize });
        res.json({
            ok: true,
            ...result,
        });
    };
}

export const activityController = new ActivityController(activityRepo);

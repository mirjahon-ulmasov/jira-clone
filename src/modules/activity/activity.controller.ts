import { Request, Response } from 'express';
import { activityRepo, ActivityRepo } from './activity.repository';

export class ActivityController {
    constructor(private repo: ActivityRepo) {}

    list = async (req: Request, res: Response) => {
        const logs = await this.repo.listByProject(req.params.projectId);
        res.status(200).json({ ok: true, data: logs });
    };
}

export const activityController = new ActivityController(activityRepo);

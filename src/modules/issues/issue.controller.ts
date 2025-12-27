import type { Request, Response } from 'express';
import { issueRepo, IssueRepo } from './issue.repository';
import { issueService, IssueService } from './issue.service';

export class IssueController {
    constructor(private issueService: IssueService, private issueRepo: IssueRepo) {}

    create = async (req: Request, res: Response) => {
        const issue = await this.issueService.create({
            projectId: req.params.projectId,
            reporterId: req.user!.id,
            ...req.body,
        });

        return res.status(201).json({ ok: true, data: issue });
    };

    list = async (req: Request, res: Response) => {
        const issues = await this.issueRepo.listByProject(req.params.projectId);
        return res.json({ ok: true, data: issues });
    };

    detail = async (req: Request, res: Response) => {
        const result = await this.issueRepo.findById(req.params.issueId);
        return res.json({ ok: true, data: result });
    };

    move = async (req: Request, res: Response) => {
        const issue = await this.issueService.moveIssue({
            issueId: req.params.issueId,
            columnId: req.body.columnId,
            position: req.body.position,
            actorId: req.user!.id,
        });

        return res.json({ ok: true, data: issue });
    };
}

export const issueController = new IssueController(issueService, issueRepo);

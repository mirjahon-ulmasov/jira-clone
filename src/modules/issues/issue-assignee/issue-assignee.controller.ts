import { Request, Response } from 'express';
import { issueAssigneeService, IssueAssigneeService } from './issue-assignee.service';
import { IssueAssigneeRepo } from './issue-assignee.repository';

export class IssueAssigneeController {
    constructor(private service: IssueAssigneeService) {}

    assign = async (req: Request, res: Response) => {
        const result = await this.service.assignUser({
            actorId: req.user!.id,
            userId: req.body.userId,
            issueId: req.params.issueId, 
        });
        res.status(201).json({ ok: true, data: result });
    };

    list = async (req: Request, res: Response) => {
        const result = await this.service.list(req.params.issueId);
        res.status(200).json({ ok: true, data: result });
    };
}

export const issueAssigneeController = new IssueAssigneeController(issueAssigneeService);

import { Request, Response } from 'express';
import { issueCommentService, IssueCommentService } from './issue-comment.service';

export class IssueCommentController {
    constructor(private service: IssueCommentService) {}

    comment = async (req: Request, res: Response) => {
        const result = await this.service.addComment({
            issueId: req.params.issueId,
            authorId: req.user!.id,
            content: req.body.content,
        });
        res.status(201).json({ ok: true, data: result });
    };

    delete = async (req: Request, res: Response) => {
        const result = await this.service.deleteComment(req.params.commentId);
        res.status(200).json({ ok: true, data: result });
    };
}

export const issueCommentController = new IssueCommentController(issueCommentService);

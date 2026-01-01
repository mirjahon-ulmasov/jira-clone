import { Request, Response } from 'express';
import { attachmentService, AttachmentService } from './attachment.service';

export class AttachmentController {
    constructor(private service: AttachmentService) {}

    getUploadUrl = async (req: Request, res: Response) => {
        const { filename, mimeType } = req.body;
        const result = await this.service.generateUploadUrl({
            filename,
            mimeType,
            projectId: req.projectId!,
        });

        res.json({ ok: true, data: result });
    };

    confirmUpload = async (req: Request, res: Response) => {
        const attachment = await this.service.confirmUpload({
            projectId: req.projectId!,
            uploaderId: req.user!.id,
            ...req.body,
        });

        res.json({ ok: true, data: attachment });
    };
}

export const attachmentController = new AttachmentController(attachmentService);

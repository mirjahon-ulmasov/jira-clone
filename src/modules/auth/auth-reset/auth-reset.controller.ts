import { Request, Response } from 'express';
import { resetPasswordService, ResetPasswordService } from './auth-reset.service';

export class ResetPasswordController {
    constructor(private service: ResetPasswordService) {}

    request = async (req: Request, res: Response) => {
        await this.service.request(req.body.phone);

        res.json({ ok: true, message: 'If phone exists, SMS was sent' });
    };

    confirm = async (req: Request, res: Response) => {
        await this.service.confirm(req.body);

        res.json({ ok: true, message: 'Password updated successfully' });
    };
}

export const resetPasswordController = new ResetPasswordController(resetPasswordService);

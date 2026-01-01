import { authMiddleware } from '@/middlewares/auth.middleware';
import { requireProjectMember } from '@/middlewares/requireProjectMember.middleware';
import { Router } from 'express';
import { attachmentController } from './attachment.controller';

export const attachmentRoutes = Router();

attachmentRoutes.use(authMiddleware);

attachmentRoutes.post('/upload-url', requireProjectMember(), attachmentController.getUploadUrl);

attachmentRoutes.post('/confirm', requireProjectMember(), attachmentController.confirmUpload);

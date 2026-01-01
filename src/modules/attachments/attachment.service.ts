import crypto from 'crypto';
import { DeleteObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { s3 } from '@/config/s3.config';
import { prisma } from '@/config/prisma.config';
import { NotFoundError } from '@/errors/NotFoundError';
import { ActivityType, PrismaClient } from '@/generated/prisma/client';
import { activityService, ActivityService } from '../activity/activity.service';

export class AttachmentService {
    constructor(private prisma: PrismaClient, private activityService: ActivityService) {}

    async generateUploadUrl(params: { projectId: string; filename: string; mimeType: string }) {
        const key = `projects/${params.projectId}/${crypto.randomUUID()}-${params.filename}`;

        const command = new PutObjectCommand({
            Bucket: process.env.AWS_STORAGE_BUCKET_NAME!,
            Key: key,
            ContentType: params.mimeType,
        });

        const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 60 });

        return {
            uploadUrl,
            key,
            bucket: process.env.AWS_STORAGE_BUCKET_NAME!,
        };
    }

    async confirmUpload(params: {
        projectId: string;
        uploaderId: string;
        issueId?: string;
        commentId?: string;
        s3Key: string;
        filename: string;
        mimeType: string;
        size: number;
    }) {
        const attachment = await this.prisma.attachments.create({
            data: {
                projectId: params.projectId,
                uploaderId: params.uploaderId,
                issueId: params.issueId,
                commentId: params.commentId,
                fileName: params.filename,
                mimeType: params.mimeType,
                size: params.size,
                s3Key: params.s3Key,
                s3Bucket: process.env.AWS_STORAGE_BUCKET_NAME!,
            },
        });

        if (params.issueId) {
            await this.activityService.log({
                projectId: params.projectId,
                actorId: params.uploaderId,
                type: ActivityType.ISSUE_ATTACHMENT_ADDED,
                entityType: 'ISSUE',
                entityId: params.issueId,
                meta: {
                    attachmentId: attachment.id,
                    filename: params.filename,
                },
            });
        }

        return attachment;
    }

    async deleteAttachment(id: string) {
        const attachment = await this.prisma.attachments.findUnique({ where: { id } });
        if (!attachment) throw new NotFoundError('Attachment not found');

        await s3.send(
            new DeleteObjectCommand({
                Bucket: attachment.s3Bucket,
                Key: attachment.s3Key,
            })
        );

        await this.prisma.attachments.delete({ where: { id } });
    }
}

export const attachmentService = new AttachmentService(prisma, activityService)
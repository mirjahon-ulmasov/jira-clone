import bcrypt from 'bcrypt';
import { prisma } from '@/config/prisma.config';
import { sendSMS } from '@/services/eskiz.service';
import { PrismaClient } from '@/generated/prisma/client';
import { NotFoundError } from '@/errors/NotFoundError';
import { ForbiddenError } from '@/errors/ForbiddenError';
import { hashPassword } from '@/utils/password';

export class ResetPasswordService {
    constructor(private prisma: PrismaClient) {}

    async request(phone: string) {
        const code = Math.floor(1000 + Math.random() * 9000).toString(); // 1000 - 9999
        const codeHash = await bcrypt.hash(code, 10);

        await this.prisma.passwordResetToken.create({
            data: {
                phone,
                codeHash,
                expiresAt: new Date(Date.now() + 5 * 60 * 1000), // 5min
            },
        });

        console.log(code);
        // await sendSMS(phone, `Your reset code: ${code}`);
    }

    async confirm(params: { phone: string; code: string; newPassword: string }) {
        const { phone, code, newPassword } = params;

        // 1. Find the token
        const record = await this.prisma.passwordResetToken.findFirst({
            where: {
                phone,
                usedAt: null,
                expiresAt: { gt: new Date() },
            },
            orderBy: { createdAt: 'desc' },
        });
        if (!record || record.attempts >= 3) {
            throw new ForbiddenError(
                'This code is invalid or has been locked due to too many attempts'
            );
        }

        // 2. Verify code
        const isMatch = await bcrypt.compare(code, record.codeHash);
        if (!isMatch) {
            await this.prisma.passwordResetToken.update({
                where: { id: record.id },
                data: { attempts: { increment: 1 } },
            });

            const remained = 2 - record.attempts;
            throw new ForbiddenError(`Invalid code. You have ${remained} attempts left`);
        }

        // 3. Check if user exists
        const user = await this.prisma.user.findUnique({
            where: { phone },
        });
        if (!user) throw new NotFoundError('No user found with this phone number');

        const passwordHash = await hashPassword(newPassword);

        await this.prisma.$transaction([
            this.prisma.user.update({
                where: { phone },
                data: { password: passwordHash },
            }),

            this.prisma.passwordResetToken.update({
                where: { id: record.id },
                data: { usedAt: new Date() },
            }),
        ]);
    }
}

export const resetPasswordService = new ResetPasswordService(prisma);

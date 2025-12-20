import { prisma } from '@/config/prisma.config';
import { PrismaClient } from '@/generated/prisma/client';

export class UserRepo {
    constructor(private prisma: PrismaClient) {}

    async findByEmail(email: string) {
        return this.prisma.user.findUnique({
            where: { email },
        });
    }

    async findById(id: string) {
        return this.prisma.user.findUnique({
            where: { id },
        });
    }

    async create(data: { email: string; password: string; full_name: string }) {
        return this.prisma.user.create({
            data: {
                email: data.email,
                password: data.password,
                full_name: data.full_name,
            },
        });
    }
}

export const userRepo = new UserRepo(prisma)
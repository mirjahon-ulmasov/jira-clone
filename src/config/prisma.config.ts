import { PrismaClient as Prisma } from '../generated/prisma/client';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { env } from './env.config';

const adapter = new PrismaMariaDb({
    host: env.MYSQL_HOST,
    port: env.MYSQL_PORT,
    user: env.MYSQL_USER,
    password: env.MYSQL_PASSWORD,
    database: env.MYSQL_DATABASE,
    connectionLimit: 5,
});

export const prisma = new Prisma({ adapter, log: ['error', 'warn'] });
export type PrismaClient = typeof prisma;
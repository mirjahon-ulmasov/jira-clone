import { app } from './app';
import { env } from './config/env.config';
import { prisma } from './config/prisma.config';
import { redis } from './config/redis.config';

async function startServer() {
    try {
        console.log('⏳ Connecting to database...');
        await prisma.$connect();
        console.log('📦 [Prisma] connected');

        console.log('⏳ Connecting to redis...');
        await redis.connect();
        console.log('🔴 [Redis] connected');

        app.listen(env.PORT, () => {
            console.log(`🚀 [Server] running on port ${env.PORT}`);
        });
    } catch (err) {
        console.error('❌ Startup failed', err);
        process.exit(1);
    }
}

startServer();

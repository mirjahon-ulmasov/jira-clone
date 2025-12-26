import http from "http"
import { Server as SocketIOServer } from "socket.io";
import { env } from '@/config/env.config';
import { redis } from '@/config/redis.config';
import { prisma } from '@/config/prisma.config';
import { initSocket } from "./config/socket.config";
import { app } from './app';

export let io: SocketIOServer;

async function startServer() {
    try {
        console.log('⏳ Connecting to database...');
        await prisma.$connect();
        console.log('📦 [Prisma] connected');

        console.log('⏳ Connecting to redis...');
        await redis.connect();
        console.log('🔴 [Redis] connected');

        const server = http.createServer(app)
        io = initSocket(server);

        server.listen(env.PORT, () => {
            console.log(`🚀 [HTTP + Socket] running on port ${env.PORT}`);
        });
    } catch (err) {
        console.error('❌ Startup failed', err);
        process.exit(1);
    }
}

startServer();

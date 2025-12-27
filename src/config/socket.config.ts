import http from 'http';
import { Server } from 'socket.io';
import { verifyAccessToken } from '@/utils/token';
import { prisma } from './prisma.config';

export function initSocket(server: http.Server) {
    const io = new Server(server, {
        cors: {
            origin: true,
            credentials: true,
        },
    });

    io.use(async (socket, next) => {
        try {
            const token =
                socket.handshake.auth?.token ||
                socket.handshake.headers.authorization?.replace('Bearer ', '');

            if (!token) return next(new Error('Unauthorized'));

            const payload = verifyAccessToken(token);
            console.log('👤 Connected: ' + payload.email);

            socket.data.userId = payload.sub;
            next();
        } catch {
            next(new Error('Unauthorized'));
        }
    });

    io.on('connection', async (socket) => {
        const userId = socket.data.userId;

        const memberships = await prisma.projectMember.findMany({
            where: { userId },
            select: { projectId: true },
        });

        memberships.forEach((p) => {
            socket.join(`project:${p.projectId}`);
        });

        socket.on('disconnect', () => {
            // cleanup if needed
        });
    });

    return io;
}

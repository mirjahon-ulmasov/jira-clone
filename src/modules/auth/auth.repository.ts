import crypto from 'crypto';
import { Redis } from 'ioredis';
import { redis } from '../../config/redis.config';

export class AuthRepo {
    constructor(private redis: Redis) {}

    private sha256(input: string): string {
        return crypto.createHash('sha256').update(input).digest('hex');
    }

    private refreshKey(userId: string, sessionId: string): string {
        return `rt:${userId}:${sessionId}`;
    }

    hashToken(token: string): string {
        return this.sha256(token);
    }

    async storeRefreshToken(data: { userId: string; sessionId: string; refreshToken: string; ttlSeconds: number }) {
        const key = this.refreshKey(data.userId, data.sessionId);
        const hashed = this.hashToken(data.refreshToken)
        return this.redis.set(key, hashed, 'EX', data.ttlSeconds);
    }

    async getStoredRefreshHash(userId: string, sessionId: string): Promise<string | null> {
        const key = this.refreshKey(userId, sessionId);
        return this.redis.get(key);
    }

    async deleteRefreshSession(userId: string, sessionId: string): Promise<number> {
        const key = this.refreshKey(userId, sessionId);
        return this.redis.del(key);
    }
}

export const authRepo = new AuthRepo(redis);

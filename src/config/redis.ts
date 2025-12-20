import Redis from 'ioredis';
import { env } from './env';

export const redis = new Redis(env.REDIS_PORT, env.REDIS_HOST, {
    lazyConnect: true,
});
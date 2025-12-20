import Redis from 'ioredis';
import { env } from './env.config';

export const redis = new Redis(env.REDIS_PORT, env.REDIS_HOST, {
    lazyConnect: true,
});
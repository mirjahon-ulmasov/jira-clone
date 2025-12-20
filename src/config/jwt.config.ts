import { env } from './env.config';

export const jwtConfig = {
    accessSecret: env.JWT_ACCESS_SECRET,
    refreshSecret: env.JWT_REFRESH_SECRET,
    accessTtlMin: env.ACCESS_TTL_MIN,
    refreshTtlDays: env.REFRESH_TTL_DAYS,
};

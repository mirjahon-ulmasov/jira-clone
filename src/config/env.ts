import { config } from "dotenv";

config();

export const env = {
    NODE_ENV: process.env.NODE_ENV ?? 'development',
    PORT: Number(process.env.PORT ?? 5000),

    DATABASE_URL: process.env.DATABASE_URL!,
    REDIS_URL: process.env.REDIS_URL!,

    MYSQL_HOST: process.env.MYSQL_HOST!,
    MYSQL_PORT: Number(process.env.MYSQL_PORT || 3307),
    MYSQL_ROOT_PASSWORD: process.env.MYSQL_ROOT_PASSWORD!,
    MYSQL_DATABASE: process.env.MYSQL_DATABASE!,
    MYSQL_USER: process.env.MYSQL_USER!,
    MYSQL_PASSWORD: process.env.MYSQL_PASSWORD!,

    REDIS_HOST: process.env.REDIS_HOST!,
    REDIS_PORT: Number(process.env.REDIS_PORT || 6379),

    JWT_ACCESS_TOKEN_SECRET: process.env.JWT_ACCESS_TOKEN_SECRET!,
    JWT_REFRESH_TOKEN_SECRET: process.env.JWT_REFRESH_TOKEN_SECRET!,
    JWT_ACCESS_TOKEN_EXPIRATION: process.env.JWT_ACCESS_TOKEN_EXPIRATION ?? '1h',
    JWT_REFRESH_TOKEN_EXPIRATION: process.env.JWT_REFRESH_TOKEN_EXPIRATION ?? '7d',
};

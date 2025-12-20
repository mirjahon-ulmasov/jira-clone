import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { jwtConfig } from '@/config/jwt.config';

export interface AccessPayload {
    sub: string; // userId
    email: string;
}

export interface RefreshPayload {
    sub: string; // userId
    sid: string; // sessionId
}

export function createSessionId(): string {
    return crypto.randomUUID();
}

export function signAccessToken(payload: AccessPayload): string {
    return jwt.sign(payload, jwtConfig.accessSecret, {
        expiresIn: `${jwtConfig.accessTtlMin}m`,
    });
}

export function signRefreshToken(payload: RefreshPayload): string {
    return jwt.sign(payload, jwtConfig.refreshSecret, {
        expiresIn: `${jwtConfig.refreshTtlDays}d`,
    });
}

export function verifyRefreshToken(token: string) {
    return jwt.verify(token, jwtConfig.refreshSecret) as RefreshPayload;
}

export function verifyAccessToken(token: string) {
    return jwt.verify(token, jwtConfig.accessSecret) as AccessPayload;
}

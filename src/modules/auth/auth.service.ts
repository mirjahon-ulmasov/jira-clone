import { jwtConfig } from '@/config/jwt.config';
import { createSessionId, signAccessToken, signRefreshToken, verifyRefreshToken } from '@/utils/token';
import { comparePassword, hashPassword } from '@/utils/password';
import { ConflictError } from '@/errors/ConflictError';
import { NotFoundError } from '@/errors/NotFoundError';
import { UnauthorizedError } from '@/errors/UnauthorizedError';
import { userRepo, UserRepo } from '../users/user.repository';
import { authRepo, AuthRepo } from './auth.repository';

export class AuthService {
    constructor(private userRepo: UserRepo, private authRepo: AuthRepo) {}

    async register(params: { email: string; password: string; full_name: string }) {
        const email = params.email.toLowerCase();
        const exists = await this.userRepo.findByEmail(email);

        if (exists) throw new ConflictError('Email already in use');

        const hashed = await hashPassword(params.password);
        const user = await this.userRepo.create({
            email,
            password: hashed,
            full_name: params.full_name,
        });

        return { id: user.id, email: user.email, full_name: user.full_name };
    }

    async login(params: { email: string; password: string }) {
        const user = await this.userRepo.findByEmail(params.email.toLowerCase());

        if (!user || !(await comparePassword(params.password, user.password))) {
            throw new UnauthorizedError('Invalid credentials');
        }

        const sessionId = createSessionId();
        const accessToken = signAccessToken({ sub: user.id, email: user.email });
        const refreshToken = signRefreshToken({ sub: user.id, sid: sessionId });
        const ttlSeconds = jwtConfig.refreshTtlDays * 24 * 60 * 60;

        await this.authRepo.storeRefreshToken({
            userId: user.id,
            sessionId,
            refreshToken,
            ttlSeconds,
        });

        return {
            user: { id: user.id, email: user.email, full_name: user.full_name },
            access: accessToken,
            refresh: refreshToken,
        };
    }

    async refresh(refreshToken: string) {
        const payload = verifyRefreshToken(refreshToken);

        const storedHash = await this.authRepo.getStoredRefreshHash(payload.sub, payload.sid);
        if (!storedHash) throw new UnauthorizedError('Refresh session not found');

        const incomingHash = this.authRepo.hashToken(refreshToken);
        if (storedHash !== incomingHash) {
            await this.authRepo.deleteRefreshSession(payload.sub, payload.sid);
            throw new UnauthorizedError('Invalid token - theft detected');
        }

        const user = await this.userRepo.findById(payload.sub);
        if (!user) throw new NotFoundError('User not found');

        const accessToken = signAccessToken({ sub: user.id, email: user.email });
        const newRefreshToken = signRefreshToken({ sub: user.id, sid: payload.sid });

        const ttlSeconds = jwtConfig.refreshTtlDays * 24 * 60 * 60;
        await this.authRepo.storeRefreshToken({
            userId: user.id,
            sessionId: payload.sid,
            refreshToken: newRefreshToken,
            ttlSeconds,
        });

        return {
            user: { id: user.id, email: user.email, full_name: user.full_name },
            access: accessToken,
            refresh: newRefreshToken,
        };
    }

    async logout(refreshToken: string) {
        try {
            const payload = verifyRefreshToken(refreshToken);
            await this.authRepo.deleteRefreshSession(payload.sub, payload.sid);
        } catch {
            // Silently fail for logout
        }
        return true;
    }
}

export const authService = new AuthService(userRepo, authRepo);

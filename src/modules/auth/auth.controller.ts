import type { Request, Response } from 'express';
import { jwtConfig } from '../../config/jwt.config';
import { authService, AuthService } from './auth.service';
import { UnauthorizedError } from '../../errors/UnauthorizedError';

const REFRESH_COOKIE = 'refresh_token';

export class AuthController {
    constructor(private authService: AuthService) {}

    private setRefreshCookie(res: Response, token: string) {
        res.cookie(REFRESH_COOKIE, token, {
            httpOnly: true,
            sameSite: 'lax',
            secure: process.env.NODE_ENV === 'production',
            path: '/auth/refresh',
            maxAge: jwtConfig.refreshTtlDays * 24 * 60 * 60 * 1000,
        });
    }

    private clearRefreshCookie(res: Response) {
        res.clearCookie(REFRESH_COOKIE, { path: '/auth/refresh' });
    }

    private extractRefreshToken(req: Request): string | undefined {
        return (
            req.cookies?.[REFRESH_COOKIE] ||
            req.body?.refresh ||
            req.headers['authorization']?.replace('Bearer ', '')
        );
    }

    register = async (req: Request, res: Response) => {
        const user = await this.authService.register(req.body);
        return res.status(201).json({ ok: true, user });
    };

    login = async (req: Request, res: Response) => {
        const result = await this.authService.login(req.body);
        this.setRefreshCookie(res, result.refresh);

        return res.json({ ok: true, ...result });
    };

    refresh = async (req: Request, res: Response) => {
        const refreshToken = this.extractRefreshToken(req);

        if (!refreshToken) {
            throw new UnauthorizedError('Refresh token missing');
        }

        const result = await this.authService.refresh(refreshToken);
        this.setRefreshCookie(res, result.refresh);

        return res.json({ ok: true, ...result });
    };

    logout = async (req: Request, res: Response) => {
        const refreshToken = this.extractRefreshToken(req);
        if (refreshToken) {
            await this.authService.logout(refreshToken);
        }
        this.clearRefreshCookie(res);
        return res.json({ ok: true });
    };
}

export const authController = new AuthController(authService);

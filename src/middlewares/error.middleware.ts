import { Request, Response, NextFunction } from 'express';

export function errorMiddleware(err: any, _req: Request, res: Response, _next: NextFunction) {
    console.error(err);

    res.status(err.statusCode || 500).json({
        ok: false,
        message: err.message || 'Internal server error',
    });
}

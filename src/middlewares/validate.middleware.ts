import { type ZodObject, z } from 'zod';
import type { Request, Response, NextFunction } from 'express';
import { ValidationError } from '@/errors/ValidationError';

export const validate = (schema: ZodObject) => (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse({
        body: req.body,
        params: req.params,
        query: req.query,
    });

    if (!result.success) {
        throw new ValidationError('Invalid request data', z.treeifyError(result.error));
    }

    next();
};
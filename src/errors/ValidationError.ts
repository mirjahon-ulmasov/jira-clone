import { AppError } from './AppError';

export class ValidationError extends AppError {
    errors?: unknown;

    constructor(message = 'Validation error', errors?: unknown) {
        super(message, 422);
        this.errors = errors;
    }
}
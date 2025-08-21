export class AppError extends Error {
    constructor(
        public code: string, public status = 400, msg?: string, public meta?: any
    ) { super(msg ?? code); }
}
export const err = {
    NotFound: (what: string) => new AppError("NOT_FOUND", 404, `${what} not found`),
    Unauthorized: (msg = "unauthorized") => new AppError("UNAUTHORIZED", 401, msg),
    Forbidden: (msg = "forbidden") => new AppError("FORBIDDEN", 403, msg),
    Conflict: (msg = "conflict") => new AppError("CONFLICT", 409, msg),
    Invalid: (msg = "invalid") => new AppError("INVALID", 400, msg),
};

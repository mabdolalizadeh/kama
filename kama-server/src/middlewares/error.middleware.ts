import type { ErrorRequestHandler, RequestHandler, Response } from 'express';
import { ForeignKeyConstraintError, UniqueConstraintError, ValidationError } from 'sequelize';
import { ZodError } from 'zod';

import { env } from '../config/env.js';
import { AppError } from '../utils/app-error.js';
import { formatZodError } from './validate.middleware.js';

const sendError = (response: Response, status: number, message: string): void => {
  response.status(status).json({ ok: false, error: message });
};

export const notFoundHandler: RequestHandler = (request, response) => {
  sendError(response, 404, `Route ${request.method} ${request.originalUrl} not found`);
};

/**
 * Converts expected and unexpected errors into the API response envelope:
 * `{ ok: false, error }` (plus field details for validation errors).
 */
export const errorHandler: ErrorRequestHandler = (error, request, response, next) => {
  if (response.headersSent) {
    next(error);
    return;
  }

  if (error instanceof AppError) {
    sendError(response, error.statusCode, error.message);
    return;
  }

  if (error instanceof ZodError) {
    response.status(400).json({
      ok: false,
      error: 'Validation failed',
      errors: formatZodError(error),
    });
    return;
  }

  if (error instanceof UniqueConstraintError) {
    sendError(response, 409, 'A record with the same unique value already exists');
    return;
  }

  if (error instanceof ForeignKeyConstraintError) {
    sendError(response, 400, 'A referenced record does not exist');
    return;
  }

  if (error instanceof ValidationError) {
    sendError(response, 400, error.errors.map((issue) => issue.message).join('; '));
    return;
  }

  if (env.NODE_ENV !== 'production') {
    console.error(error);
  }

  const message =
    env.NODE_ENV === 'production'
      ? 'Internal server error'
      : error instanceof Error
        ? error.message
        : 'Internal server error';

  sendError(response, 500, message);
};

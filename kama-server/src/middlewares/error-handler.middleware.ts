import type { ErrorRequestHandler } from 'express';
import { env } from '../config/env.js';
import type { HttpError } from '../types/http.type.js';
import { logger } from '../utils/logger.js';

const errorHandler: ErrorRequestHandler = (error: HttpError, request, response, next) => {
  void next;
  const statusCode = Number(error.statusCode ?? error.status);
  const status =
    Number.isInteger(statusCode) && statusCode >= 400 && statusCode <= 599 ? statusCode : 500;
  const code = error.code ?? (status === 500 ? 'internal_server_error' : 'request_error');
  const message =
    status === 500 && env.NODE_ENV === 'production'
      ? 'An unexpected error occurred'
      : error.message || 'An unexpected error occurred';

  if (status >= 500) {
    logger.error('request_failed', {
      error: { name: error.name, message: error.message, code },
      method: request.method,
      path: request.path,
      status,
    });
  }

  response.status(status).json({
    success: false,
    data: null,
    meta: null,
    error: {
      code,
      message,
      ...(env.NODE_ENV !== 'production' && error.errors ? { details: error.errors } : {}),
    },
  });
};

export default errorHandler;

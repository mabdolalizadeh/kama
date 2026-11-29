import type { NextFunction, Request, Response } from 'express';

export type AsyncRouteHandler = (
  request: Request,
  response: Response,
  next: NextFunction,
) => void | Promise<void>;

export interface HttpError extends Error {
  status?: number;
  statusCode?: number;
  code?: string;
  errors?: unknown;
}

export interface SuccessResponseOptions {
  statusCode: number;
  data?: unknown;
  meta?: unknown;
}

export interface FailedResponseOptions {
  statusCode: number;
  code: string;
  message: string;
  details?: unknown;
}

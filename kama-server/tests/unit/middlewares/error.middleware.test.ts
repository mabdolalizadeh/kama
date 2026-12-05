import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';

process.env.NODE_ENV = 'test';
process.env.DB_NAME = 'kama_test';
process.env.DB_USER = 'kama_test';
process.env.DB_PASSWORD = 'kama_test';
process.env.JWT_ACCESS_SECRET = 'a'.repeat(32);
process.env.JWT_REFRESH_SECRET = 'b'.repeat(32);
process.env.COOKIE_SECRET = 'c'.repeat(32);

const { errorHandler, notFoundHandler } =
  await import('../../../src/middlewares/error.middleware.js');
const { AppError } = await import('../../../src/utils/app-error.js');

interface ResponseState {
  statusCode?: number;
  body?: { ok?: boolean; error?: string; errors?: { field: string }[] };
}

const createResponse = (headersSent = false): { response: Response; state: ResponseState } => {
  const state: ResponseState = {};

  const response = {
    headersSent,
    status(code: number) {
      state.statusCode = code;
      return response;
    },
    json(body: unknown) {
      state.body = body as ResponseState['body'];
      return response;
    },
  } as unknown as Response;

  return { response, state };
};

const createNext = (): {
  next: NextFunction;
  wasCalled: () => boolean;
  getError: () => unknown;
} => {
  let called = false;
  let lastError: unknown;

  const next: NextFunction = (error?: unknown) => {
    called = true;
    lastError = error;
  };

  return { next, wasCalled: () => called, getError: () => lastError };
};

describe('errorHandler', () => {
  it('maps AppError to its status code and message', () => {
    const { response, state } = createResponse();
    const { next } = createNext();

    errorHandler(
      new AppError(409, 'A school with this slug already exists'),
      {} as Request,
      response,
      next,
    );

    assert.equal(state.statusCode, 409);
    assert.deepEqual(state.body, {
      ok: false,
      error: 'A school with this slug already exists',
    });
  });

  it('formats Zod validation errors consistently', () => {
    const { response, state } = createResponse();
    const { next } = createNext();
    const error = z.object({ name: z.string() }).safeParse({}).error;

    errorHandler(error, {} as Request, response, next);

    assert.equal(state.statusCode, 400);
    assert.equal(state.body?.error, 'Validation failed');
    assert.equal(state.body?.errors?.[0]?.field, 'name');
  });

  it('returns 500 for unexpected errors', () => {
    const { response, state } = createResponse();
    const { next } = createNext();

    errorHandler(new Error('boom'), {} as Request, response, next);

    assert.equal(state.statusCode, 500);
    assert.equal(state.body?.ok, false);
  });

  it('forwards the error when headers were already sent', () => {
    const { response } = createResponse(true);
    const { next, wasCalled, getError } = createNext();

    errorHandler(new Error('late failure'), {} as Request, response, next);

    assert.equal(wasCalled(), true);
    assert.equal((getError() as Error).message, 'late failure');
  });
});

describe('notFoundHandler', () => {
  it('returns the standard 404 envelope', () => {
    const { response, state } = createResponse();
    const request = { method: 'GET', originalUrl: '/api/v1/missing' } as Request;

    notFoundHandler(request, response, () => undefined);

    assert.equal(state.statusCode, 404);
    assert.equal(state.body?.ok, false);
    assert.match(state.body?.error ?? '', /not found/);
  });
});

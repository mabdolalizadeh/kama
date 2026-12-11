import assert from 'node:assert/strict';
import { afterEach, describe, it, mock } from 'node:test';

import type { NextFunction, Request, Response } from 'express';

process.env.NODE_ENV = 'test';
process.env.DB_NAME = 'kama_test';
process.env.DB_USER = 'kama_test';
process.env.DB_PASSWORD = 'kama_test';
process.env.JWT_ACCESS_SECRET = 'a'.repeat(32);
process.env.JWT_REFRESH_SECRET = 'b'.repeat(32);
process.env.COOKIE_SECRET = 'c'.repeat(32);

const { authenticate, requireRole } = await import('../../../src/middlewares/auth.middleware.js');
const { signAccessToken } = await import('../../../src/utils/token.utils.js');
const { User } = await import('../../../src/database/models/index.js');

interface ResponseState {
  statusCode?: number;
  body?: { ok?: boolean; error?: string };
}

const createResponse = (): { response: Response; state: ResponseState } => {
  const state: ResponseState = {};

  const response = {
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

const createRequest = (authorization?: string): Request =>
  ({ headers: { authorization } }) as unknown as Request;

const createNext = (): { next: NextFunction; wasCalled: () => boolean } => {
  let called = false;

  const next: NextFunction = () => {
    called = true;
  };

  return { next, wasCalled: () => called };
};

afterEach(() => {
  mock.restoreAll();
});

describe('authenticate', () => {
  it('rejects a request without a bearer token', async () => {
    const { response, state } = createResponse();
    const { next, wasCalled } = createNext();

    await authenticate(createRequest(), response, next);

    assert.equal(wasCalled(), false);
    assert.equal(state.statusCode, 401);
    assert.equal(state.body?.ok, false);
  });

  it('rejects an invalid token', async () => {
    const { response, state } = createResponse();
    const { next, wasCalled } = createNext();

    await authenticate(createRequest('Bearer not-a-valid-token'), response, next);

    assert.equal(wasCalled(), false);
    assert.equal(state.statusCode, 401);
  });

  it('loads the user and attaches roles for a valid token', async () => {
    const roles = [{ name: 'admin', permissions: [{ key: 'schools.read' }] }];
    mock.method(User, 'findByPk', async () => ({
      id: 'user-1',
      status: 'active',
      get: () => roles,
    }));

    const { response } = createResponse();
    const request = createRequest(`Bearer ${signAccessToken({ sub: 'user-1', role: 'admin' })}`);
    const { next, wasCalled } = createNext();

    await authenticate(request, response, next);

    assert.equal(wasCalled(), true);
    assert.deepEqual(request.user, {
      id: 'user-1',
      sub: 'user-1',
      role: 'admin',
      roles: ['admin'],
      permissions: ['schools.read'],
    });
  });
});

describe('requireRole', () => {
  it('rejects an authenticated user without the required role', () => {
    const { response, state } = createResponse();
    const request = {
      user: { id: 'user-2', sub: 'user-2', role: 'user', roles: ['user'], permissions: [] },
    } as unknown as Request;
    const { next, wasCalled } = createNext();

    requireRole('admin')(request, response, next);

    assert.equal(wasCalled(), false);
    assert.equal(state.statusCode, 403);
  });

  it('allows an administrator', () => {
    const { response } = createResponse();
    const request = {
      user: { id: 'user-1', sub: 'user-1', role: 'admin', roles: ['admin'], permissions: [] },
    } as unknown as Request;
    const { next, wasCalled } = createNext();

    requireRole('admin')(request, response, next);

    assert.equal(wasCalled(), true);
  });

  it('rejects an unauthenticated request', () => {
    const { response, state } = createResponse();
    const { next, wasCalled } = createNext();

    requireRole('admin')(createRequest(), response, next);

    assert.equal(wasCalled(), false);
    assert.equal(state.statusCode, 401);
  });
});

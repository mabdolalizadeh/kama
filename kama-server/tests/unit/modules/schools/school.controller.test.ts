import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import type { Request, Response } from 'express';

import type { SchoolService } from '../../../../src/modules/schools/school.service.js';

process.env.NODE_ENV = 'test';
process.env.DB_NAME = 'kama_test';
process.env.DB_USER = 'kama_test';
process.env.DB_PASSWORD = 'kama_test';
process.env.JWT_ACCESS_SECRET = 'a'.repeat(32);
process.env.JWT_REFRESH_SECRET = 'b'.repeat(32);
process.env.COOKIE_SECRET = 'c'.repeat(32);

const { SchoolController } = await import('../../../../src/modules/schools/school.controller.js');

interface ResponseState {
  statusCode?: number;
  body?: unknown;
}

const createResponse = (): { response: Response; state: ResponseState } => {
  const state: ResponseState = {};

  const response = {
    status(code: number) {
      state.statusCode = code;
      return response;
    },
    json(body: unknown) {
      state.body = body;
      return response;
    },
    send() {
      return response;
    },
  } as unknown as Response;

  return { response, state };
};

const fakeService = {
  list: async () => ({
    items: [],
    pagination: { page: 1, limit: 20, total: 0, pages: 0 },
  }),
  getById: async () => ({ id: 'school-1', name: 'Kama' }),
  create: async () => ({ id: 'school-2', name: 'New school' }),
  update: async () => ({ id: 'school-1', name: 'Updated' }),
  remove: async () => undefined,
} as unknown as SchoolService;

const controller = new SchoolController(fakeService);

describe('SchoolController', () => {
  it('lists schools with a 200 response', async () => {
    const { response, state } = createResponse();

    await controller.list({ query: {} } as unknown as Request, response);

    assert.equal(state.statusCode, 200);
    assert.deepEqual(state.body, {
      ok: true,
      body: {
        items: [],
        pagination: { page: 1, limit: 20, total: 0, pages: 0 },
      },
    });
  });

  it('creates a school with a 201 response', async () => {
    const { response, state } = createResponse();

    await controller.create({ body: {} } as unknown as Request, response);

    assert.equal(state.statusCode, 201);
    assert.equal((state.body as { body: { id: string; name: string } }).body.id, 'school-2');
    assert.equal((state.body as { body: { id: string; name: string } }).body.name, 'New school');
  });

  it('retrieves a school with a 200 response', async () => {
    const { response, state } = createResponse();

    await controller.retrieve({ params: { id: 'school-1' } } as unknown as Request, response);

    assert.equal(state.statusCode, 200);
  });

  it('deletes a school with a 204 response', async () => {
    const { response, state } = createResponse();

    await controller.remove({ params: { id: 'school-1' } } as unknown as Request, response);

    assert.equal(state.statusCode, 204);
  });
});

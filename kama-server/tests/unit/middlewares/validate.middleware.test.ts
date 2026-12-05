import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import type { NextFunction, Request, Response } from 'express';

import { validateRequest } from '../../../src/middlewares/validate.middleware.js';
import { createSchoolSchema, schoolQuerySchema } from '../../../src/validators/school.validator.js';

const validSchool = {
  name: 'Kama High School',
  slug: 'kama-high-school',
  address: 'Valiasr Street, No. 12',
  schoolType: 'private',
  gender: 'mixed',
  districtId: '3f1c2a9e-5b7d-4c8e-9f0a-1b2c3d4e5f60',
  coordinates: { latitude: 35.7, longitude: 51.4 },
};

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
  } as unknown as Response;

  return { response, state };
};

const createRequest = (parts: { body?: unknown; params?: unknown; query?: unknown }): Request =>
  ({ body: {}, params: {}, query: {}, ...parts }) as unknown as Request;

const createNext = (): { next: NextFunction; wasCalled: () => boolean } => {
  let called = false;

  const next: NextFunction = () => {
    called = true;
  };

  return { next, wasCalled: () => called };
};

describe('validateRequest', () => {
  it('replaces the body with the parsed value and calls next', () => {
    const { response } = createResponse();
    const request = createRequest({ body: { ...validSchool, name: '  Kama  ' } });
    const { next, wasCalled } = createNext();

    validateRequest({ body: createSchoolSchema })(request, response, next);

    assert.equal(wasCalled(), true);
    assert.equal((request.body as { name: string }).name, 'Kama');
  });

  it('returns a consistent 400 response and does not call next on invalid input', () => {
    const { response, state } = createResponse();
    const request = createRequest({ body: { ...validSchool, schoolType: 'unknown' } });
    const { next, wasCalled } = createNext();

    validateRequest({ body: createSchoolSchema })(request, response, next);

    assert.equal(wasCalled(), false);
    assert.equal(state.statusCode, 400);

    const body = state.body as { ok: boolean; error: string; errors: { field: string }[] };

    assert.equal(body.ok, false);
    assert.equal(body.error, 'Validation failed');
    assert.equal(body.errors[0]?.field, 'schoolType');
  });

  it('validates query parameters and exposes the parsed values', () => {
    const { response } = createResponse();
    const request = createRequest({ query: { page: '2', limit: '10' } });
    const { next, wasCalled } = createNext();

    validateRequest({ query: schoolQuerySchema })(request, response, next);

    assert.equal(wasCalled(), true);
    assert.deepEqual(request.query, {
      page: 2,
      limit: 10,
      sortOrder: 'desc',
      sortBy: 'createdAt',
    });
  });

  it('validates multiple request parts in one call', () => {
    const { response } = createResponse();
    const request = createRequest({
      body: validSchool,
      query: { page: '1' },
    });
    const { next, wasCalled } = createNext();

    validateRequest({ body: createSchoolSchema, query: schoolQuerySchema })(
      request,
      response,
      next,
    );

    assert.equal(wasCalled(), true);
    assert.equal((request.query as { page: number }).page, 1);
  });
});

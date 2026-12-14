import '../../helpers/test-env.js';

import assert from 'node:assert/strict';
import type { Server } from 'node:http';
import { after, afterEach, before, describe, it, mock } from 'node:test';

import app from '../../../src/app.js';
import sequelize from '../../../src/config/database.config.js';
import Facility from '../../../src/database/models/facility.model.js';
import School from '../../../src/database/models/school.model.js';
import User from '../../../src/database/models/user.model.js';
import { signAccessToken } from '../../../src/utils/token.utils.js';

/**
 * Route-level integration tests for the school API (S2-BE-12).
 *
 * The database is represented by mocked Sequelize statics. This exercises the
 * HTTP layer (routing, authentication, validation, serialization and error
 * mapping) without requiring a live PostgreSQL instance, which keeps the suite
 * runnable in CI.
 */

let server: Server;
let baseUrl: string;

const schoolRecord = {
  id: '11111111-1111-4111-8111-111111111111',
  name: 'Kama High School',
  slug: 'kama-high-school',
  description: 'A sample school',
  schoolType: 'private',
  gender: 'mixed',
  address: 'Valiasr Street',
  latitude: 35.7,
  longitude: 51.4,
  tuitionMin: 10_000_000,
  tuitionMax: 20_000_000,
  status: 'published',
  publishedAt: '2026-01-01T00:00:00.000Z',
  archivedAt: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  district: { id: 'd-1', name: 'District 1', province: 'Tehran', city: 'Tehran' },
  levels: [{ id: 'l-1', code: 'primary', name: 'Primary' }],
  facilities: [{ id: 'f-1', name: 'Library', slug: 'library', category: 'education' }],
  media: [{ id: 'm-1', url: '/uploads/schools/photo.jpg', altText: null, sortOrder: 0 }],
};

const schoolModel = School as unknown as {
  findAndCountAll: (...args: unknown[]) => Promise<{ rows: unknown[]; count: number }>;
  findOne: (...args: unknown[]) => Promise<unknown>;
};

const userModel = User as unknown as {
  findByPk: (...args: unknown[]) => Promise<unknown>;
};

const adminToken = (): string => signAccessToken({ sub: 'user-1', role: 'admin' });

before(async () => {
  server = app.listen(0);
  await new Promise<void>((resolve) => server.once('listening', resolve));
  const address = server.address();
  assert.ok(address && typeof address !== 'string');
  baseUrl = `http://127.0.0.1:${address.port}`;
});

afterEach(() => {
  mock.restoreAll();
});

after(async () => {
  await new Promise<void>((resolve, reject) =>
    server.close((error) => (error ? reject(error) : resolve())),
  );
  await sequelize.close();
});

describe('public school routes', () => {
  it('lists published schools with a safe serialized payload', async () => {
    mock.method(schoolModel, 'findAndCountAll', async () => ({
      rows: [schoolRecord],
      count: 1,
    }));

    const response = await fetch(`${baseUrl}/api/v1/schools?page=1&limit=10`);
    const body = (await response.json()) as {
      ok: boolean;
      body: { items: Record<string, unknown>[]; pagination: Record<string, number> };
    };

    assert.equal(response.status, 200);
    assert.equal(body.ok, true);
    assert.equal(body.body.items.length, 1);
    assert.equal(body.body.items[0].name, 'Kama High School');
    assert.deepEqual(body.body.items[0].coordinates, { latitude: 35.7, longitude: 51.4 });
    assert.deepEqual(body.body.pagination, { page: 1, limit: 10, total: 1, pages: 1 });

    // Administrative fields must not leak into public responses.
    assert.equal('status' in body.body.items[0], false);
    assert.equal('deletedAt' in body.body.items[0], false);
  });

  it('rejects invalid pagination parameters', async () => {
    const response = await fetch(`${baseUrl}/api/v1/schools?limit=500`);
    const body = (await response.json()) as { ok: boolean; errors?: unknown[] };

    assert.equal(response.status, 400);
    assert.equal(body.ok, false);
    assert.ok(Array.isArray(body.errors));
  });

  it('returns 404 for a school that is not published', async () => {
    let received: Record<string, unknown> | undefined;

    mock.method(schoolModel, 'findOne', async (options: unknown) => {
      received = options as Record<string, unknown>;
      return null;
    });

    const response = await fetch(`${baseUrl}/api/v1/schools/missing-school`);

    assert.equal(response.status, 404);
    assert.equal((received?.where as Record<string, unknown>).status, 'published');
  });

  it('serves the facility reference list', async () => {
    mock.method(Facility, 'findAll', async () => [
      { id: 'f-1', name: 'Library', slug: 'library', category: 'education' },
    ]);

    const response = await fetch(`${baseUrl}/api/v1/facilities`);
    const body = (await response.json()) as { ok: boolean; body: { items: unknown[] } };

    assert.equal(response.status, 200);
    assert.equal(body.ok, true);
    assert.ok(Array.isArray(body.body.items));
    assert.equal(body.body.items.length, 1);
  });
});

describe('admin school routes', () => {
  it('rejects requests without an access token', async () => {
    const response = await fetch(`${baseUrl}/api/v1/admin/schools`);

    assert.equal(response.status, 401);
  });

  it('rejects non-admin users', async () => {
    mock.method(userModel, 'findByPk', async () => ({
      id: 'user-2',
      status: 'active',
      get: () => [{ name: 'user', permissions: [] }],
    }));

    const token = signAccessToken({ sub: 'user-2', role: 'user' });
    const response = await fetch(`${baseUrl}/api/v1/admin/schools`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    assert.equal(response.status, 403);
  });

  it('lists schools for an administrator', async () => {
    mock.method(userModel, 'findByPk', async () => ({
      id: 'user-1',
      status: 'active',
      get: () => [{ name: 'admin', permissions: [] }],
    }));
    mock.method(schoolModel, 'findAndCountAll', async () => ({
      rows: [schoolRecord],
      count: 1,
    }));

    const response = await fetch(`${baseUrl}/api/v1/admin/schools`, {
      headers: { Authorization: `Bearer ${adminToken()}` },
    });
    const body = (await response.json()) as {
      ok: boolean;
      body: { items: Record<string, unknown>[] };
    };

    assert.equal(response.status, 200);
    assert.equal(body.ok, true);
    assert.equal(body.body.items[0].status, 'published');
  });

  it('validates the create payload before reaching the service', async () => {
    mock.method(userModel, 'findByPk', async () => ({
      id: 'user-1',
      status: 'active',
      get: () => [{ name: 'admin', permissions: [] }],
    }));

    const response = await fetch(`${baseUrl}/api/v1/admin/schools`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${adminToken()}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name: 'Incomplete' }),
    });
    const body = (await response.json()) as { ok: boolean; error: string; errors: unknown[] };

    assert.equal(response.status, 400);
    assert.equal(body.ok, false);
    assert.equal(body.error, 'Validation failed');
    assert.ok(body.errors.length > 0);
  });
});

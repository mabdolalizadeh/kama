import '../helpers/test-env.js';

import assert from 'node:assert/strict';
import type { Server } from 'node:http';
import { after, afterEach, before, describe, it, mock } from 'node:test';

import app from '../../src/app.js';
import sequelize from '../../src/config/database.config.js';
import {
  AuditLog,
  EvaluationCategory,
  EvaluationCriterion,
  SchoolEvaluation,
  User,
} from '../../src/database/models/index.js';
import { signAccessToken } from '../../src/utils/token.utils.js';

let server: Server;
let baseUrl: string;

const userModel = User as unknown as {
  findByPk: (...args: unknown[]) => Promise<unknown>;
};

let currentRole = 'user';

const authenticateAs = (role: string) => {
  currentRole = role;
  mock.method(userModel, 'findByPk', async () => ({
    id: 'user-1',
    status: 'active',
    get: () => [{ name: currentRole, permissions: [] }],
  }));
};

const tokenFor = (role: string): string => signAccessToken({ sub: 'user-1', role });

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

describe('evaluation criteria routes', () => {
  it('serves active categories publicly', async () => {
    mock.method(EvaluationCategory, 'findAll', async () => [
      {
        id: 'category-1',
        code: 'academic',
        name: 'Academic',
        description: null,
        weight: 100,
        isActive: true,
      },
    ]);

    const response = await fetch(`${baseUrl}/api/v1/evaluation-categories`);
    const body = (await response.json()) as {
      ok: boolean;
      body: { items: Record<string, unknown>[] };
    };

    assert.equal(response.status, 200);
    assert.equal(body.ok, true);
    assert.equal(body.body.items.length, 1);
    assert.equal(body.body.items[0].weight, 100);
  });

  it('lists active criteria publicly with numeric fields serialized', async () => {
    mock.method(EvaluationCriterion, 'findAll', async () => [
      {
        id: 'criterion-1',
        categoryId: 'category-1',
        code: 'quality',
        name: 'Quality',
        description: null,
        dataType: 'numeric',
        minScore: '0.00',
        maxScore: '100.00',
        weight: '100.00',
        version: 1,
        isActive: true,
        category: {
          id: 'category-1',
          code: 'academic',
          name: 'Academic',
          weight: 100,
          isActive: true,
        },
      },
    ]);

    const response = await fetch(`${baseUrl}/api/v1/evaluation-criteria`);
    const body = (await response.json()) as {
      ok: boolean;
      body: { items: Record<string, unknown>[] };
    };

    assert.equal(response.status, 200);
    assert.equal(body.ok, true);
    assert.equal(body.body.items[0].minScore, 0);
    assert.equal(body.body.items[0].weight, 100);
  });

  it('requires admin role for criteria management', async () => {
    const response = await fetch(`${baseUrl}/api/v1/admin/evaluation-criteria`);
    assert.equal(response.status, 401);

    mock.method(userModel, 'findByPk', async () => ({
      id: 'user-2',
      status: 'active',
      get: () => [{ name: 'user', permissions: [] }],
    }));
    const forbidden = await fetch(`${baseUrl}/api/v1/admin/evaluation-criteria`, {
      headers: { Authorization: `Bearer ${signAccessToken({ sub: 'user-2', role: 'user' })}` },
    });
    assert.equal(forbidden.status, 403);
  });
});

describe('school claim routes', () => {
  it('requires authentication and validates claim submissions', async () => {
    const unauthenticated = await fetch(
      `${baseUrl}/api/v1/schools/11111111-1111-4111-8111-111111111111/claims`,
      { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' },
    );
    assert.equal(unauthenticated.status, 401);

    authenticateAs('user');
    const invalid = await fetch(
      `${baseUrl}/api/v1/schools/11111111-1111-4111-8111-111111111111/claims`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${tokenFor('user')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ fullName: 'A' }),
      },
    );
    const body = (await invalid.json()) as { ok: boolean; errors: unknown[] };
    assert.equal(invalid.status, 400);
    assert.equal(body.ok, false);
    assert.ok(body.errors.length > 0);
  });

  it('restricts claim review endpoints to admins', async () => {
    authenticateAs('user');
    const response = await fetch(`${baseUrl}/api/v1/admin/school-claims`, {
      headers: { Authorization: `Bearer ${tokenFor('user')}` },
    });
    assert.equal(response.status, 403);
  });
});

describe('evaluation and review routes', () => {
  it('allows evaluators to list their school evaluations and denies ordinary users', async () => {
    const schoolId = '11111111-1111-4111-8111-111111111111';

    authenticateAs('user');
    const denied = await fetch(`${baseUrl}/api/v1/schools/${schoolId}/evaluations`, {
      headers: { Authorization: `Bearer ${tokenFor('user')}` },
    });
    assert.equal(denied.status, 403);

    currentRole = 'evaluator';
    const { School } = await import('../../src/database/models/index.js');
    mock.method(School, 'findByPk', async () => ({ id: schoolId }));
    mock.method(SchoolEvaluation, 'findAndCountAll', async () => ({ rows: [], count: 0 }));

    const allowed = await fetch(
      `${baseUrl}/api/v1/schools/${schoolId}/evaluations?page=1&limit=10`,
      { headers: { Authorization: `Bearer ${tokenFor('evaluator')}` } },
    );
    const body = (await allowed.json()) as {
      ok: boolean;
      body: { items: unknown[]; pagination: Record<string, number> };
    };
    assert.equal(allowed.status, 200);
    assert.equal(body.ok, true);
    assert.deepEqual(body.body.pagination, { page: 1, limit: 10, total: 0, pages: 0 });
  });

  it('returns validation errors for invalid review ratings before touching the database', async () => {
    authenticateAs('user');
    const response = await fetch(
      `${baseUrl}/api/v1/schools/11111111-1111-4111-8111-111111111111/reviews`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${tokenFor('user')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ rating: 9, content: 'Invalid rating review' }),
      },
    );
    const body = (await response.json()) as { ok: boolean; errors: unknown[] };
    assert.equal(response.status, 400);
    assert.equal(body.ok, false);
    assert.ok(body.errors.length > 0);
  });

  it('exposes public school rankings', async () => {
    mock.method(SchoolEvaluation, 'findAll', async () => []);

    const response = await fetch(`${baseUrl}/api/v1/rankings/schools`);
    const body = (await response.json()) as {
      ok: boolean;
      body: { items: unknown[]; pagination: Record<string, number> };
    };
    assert.equal(response.status, 200);
    assert.equal(body.ok, true);
    assert.deepEqual(body.body.items, []);
    assert.deepEqual(body.body.pagination, { page: 1, limit: 20, total: 0, pages: 0 });
  });
});

describe('admin audit log routes', () => {
  it('restricts audit log access to administrators', async () => {
    const unauthenticated = await fetch(`${baseUrl}/api/v1/admin/audit-logs`);
    assert.equal(unauthenticated.status, 401);

    authenticateAs('admin');
    mock.method(AuditLog, 'findAndCountAll', async () => ({
      rows: [
        {
          id: 'audit-1',
          actorId: 'admin-1',
          actorRole: 'admin',
          action: 'school_evaluation.approved',
          entityType: 'SchoolEvaluation',
          entityId: 'eval-1',
          schoolId: 'school-1',
          metadata: { status: 'approved' },
          createdAt: new Date('2026-12-16T00:00:00.000Z'),
        },
      ],
      count: 1,
    }));

    const response = await fetch(`${baseUrl}/api/v1/admin/audit-logs?action=approved`, {
      headers: { Authorization: `Bearer ${tokenFor('admin')}` },
    });
    const body = (await response.json()) as {
      ok: boolean;
      body: { items: Record<string, unknown>[] };
    };
    assert.equal(response.status, 200);
    assert.equal(body.ok, true);
    assert.equal(body.body.items.length, 1);
    assert.equal(body.body.items[0].action, 'school_evaluation.approved');
  });
});

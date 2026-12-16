import '../../../helpers/test-env.js';

import assert from 'node:assert/strict';
import { afterEach, describe, it, mock } from 'node:test';

const { AuditService, sanitizeAuditMetadata } = await import(
  '../../../../src/modules/audit/audit.service.js'
);
const { default: AuditLog } = await import('../../../../src/database/models/audit-log.model.js');

afterEach(() => {
  mock.restoreAll();
});

describe('AuditService', () => {
  it('removes sensitive fields recursively and truncates long values', () => {
    const sanitized = sanitizeAuditMetadata({
      status: 'approved',
      nationalId: '0012345678',
      supportingDocuments: [{ reference: 'secret.pdf' }],
      nested: {
        passwordHash: 'hash',
        contactEmail: 'user@example.com',
        rejectionReason: 'private reason',
        score: 87.5,
        keep: 'x'.repeat(500),
      },
      ids: ['a', 'b'],
    }) as Record<string, unknown>;

    assert.equal(sanitized.status, 'approved');
    assert.equal('nationalId' in sanitized, false);
    assert.equal('supportingDocuments' in sanitized, false);
    const nested = sanitized.nested as Record<string, unknown>;
    assert.equal('passwordHash' in nested, false);
    assert.equal('contactEmail' in nested, false);
    assert.equal('rejectionReason' in nested, false);
    assert.equal(nested.score, 87.5);
    assert.equal((nested.keep as string).length, 200);
    assert.deepEqual(sanitized.ids, ['a', 'b']);
  });

  it('records actor, action and sanitized metadata', async () => {
    let values: Record<string, unknown> | undefined;
    mock.method(AuditLog, 'create', async (input: unknown) => {
      values = input as Record<string, unknown>;
      return { id: 'audit-1' };
    });

    await new AuditService().record({
      actor: { id: 'user-1', role: 'admin' },
      action: 'school_claim.approved',
      entityType: 'SchoolClaim',
      entityId: 'claim-1',
      schoolId: 'school-1',
      metadata: { status: 'approved', nationalId: 'secret', fullName: 'Secret Name' },
    });

    assert.equal(values?.actorId, 'user-1');
    assert.equal(values?.actorRole, 'admin');
    assert.equal(values?.action, 'school_claim.approved');
    assert.deepEqual(values?.metadata, { status: 'approved' });
  });

  it('lists audit logs with filters, ordering and pagination', async () => {
    let received: Record<string, unknown> | undefined;
    mock.method(AuditLog, 'findAndCountAll', async (options: unknown) => {
      received = options as Record<string, unknown>;
      return { rows: [{ id: 'audit-1' }], count: 3 };
    });

    const result = await new AuditService().list({
      page: 2,
      limit: 2,
      sortOrder: 'desc',
      action: 'school_evaluation.approved',
      entityType: 'SchoolEvaluation',
      entityId: 'eval-1',
    });

    assert.deepEqual(result.pagination, { page: 2, limit: 2, total: 3, pages: 2 });
    assert.equal(result.items.length, 1);
    assert.equal((received?.offset as number), 2);
    assert.deepEqual(received?.order, [
      ['createdAt', 'desc'],
      ['id', 'desc'],
    ]);
    const where = received?.where as Record<string, unknown>;
    assert.equal(where.action, 'school_evaluation.approved');
    assert.equal(where.entityType, 'SchoolEvaluation');
    assert.equal(where.entityId, 'eval-1');
  });

  it('retrieves entity history in chronological order', async () => {
    let received: Record<string, unknown> | undefined;
    mock.method(AuditLog, 'findAll', async (options: unknown) => {
      received = options as Record<string, unknown>;
      return [{ id: 'audit-1' }];
    });

    const logs = await new AuditService().listEntityHistory('SchoolEvaluation', 'eval-1', {
      sortOrder: 'asc',
    });

    assert.equal(logs.length, 1);
    assert.deepEqual(received?.where, {
      entityType: 'SchoolEvaluation',
      entityId: 'eval-1',
    });
    assert.deepEqual(received?.order, [
      ['createdAt', 'asc'],
      ['id', 'asc'],
    ]);
  });

  it('defines append-only mutation hooks on the AuditLog model', () => {
    const hooks = AuditLog.options.hooks as Record<string, unknown>;
    for (const hookName of [
      'beforeUpdate',
      'beforeDestroy',
      'beforeBulkUpdate',
      'beforeBulkDestroy',
    ]) {
      const hook = hooks[hookName];
      assert.ok(hook, `${hookName} hook must exist`);
      const hookFunction = Array.isArray(hook) ? hook[0] : hook;
      assert.throws(
        () => (hookFunction as (...args: unknown[]) => unknown)(),
        /append-only/,
      );
    }
  });
});

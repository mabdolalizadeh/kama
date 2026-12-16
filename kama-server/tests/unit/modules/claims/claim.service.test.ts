import '../../../helpers/test-env.js';

import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it, mock } from 'node:test';

const { ClaimService } = await import('../../../../src/modules/claims/claim.service.js');
const { serializeSchoolClaim } = await import('../../../../src/modules/claims/claim.serializer.js');
const { default: sequelize } = await import('../../../../src/config/database.config.js');
const {
  AuditLog,
  School,
  SchoolClaim,
  SchoolClaimDecision,
} = await import('../../../../src/database/models/index.js');
const { AppError } = await import('../../../../src/utils/app-error.js');

const claimant = {
  id: '11111111-1111-4111-8111-111111111111',
  sub: '11111111-1111-4111-8111-111111111111',
  role: 'user' as const,
  roles: ['user'],
  permissions: [],
};

const admin = {
  id: '22222222-2222-4222-8222-222222222222',
  sub: '22222222-2222-4222-8222-222222222222',
  role: 'admin' as const,
  roles: ['admin'],
  permissions: ['claims.review'],
};

const input = {
  fullName: 'Sensitive Claimant',
  nationalId: '0012345678',
  contactPhone: '09120000000',
  roleAtSchool: 'Principal',
  statement: 'Ownership statement',
  supportingDocuments: [
    { type: 'ownership_deed' as const, reference: 'private/document/secret.pdf' },
  ],
};

const claimRecord = (overrides: Record<string, unknown> = {}) => ({
  id: '33333333-3333-4333-8333-333333333333',
  schoolId: '44444444-4444-4444-8444-444444444444',
  claimantId: claimant.id,
  ...input,
  contactEmail: null,
  status: 'pending',
  reviewedBy: null,
  reviewedAt: null,
  decisionReason: null,
  decisions: [],
  createdAt: new Date('2026-12-16T00:00:00.000Z'),
  updatedAt: new Date('2026-12-16T00:00:00.000Z'),
  ...overrides,
});

beforeEach(() => {
  mock.method(
    sequelize,
    'transaction',
    async (callback: (transaction: unknown) => Promise<unknown>) =>
      callback({ LOCK: { UPDATE: 'UPDATE' } }),
  );
});

afterEach(() => {
  mock.restoreAll();
});

describe('ClaimService', () => {
  it('submits a pending claim and audits it without sensitive identifiers', async () => {
    let createValues: Record<string, unknown> | undefined;
    let auditValues: Record<string, unknown> | undefined;

    mock.method(School, 'findByPk', async () => ({ id: 'school-1' }));
    mock.method(SchoolClaim, 'findOne', async () => null);
    mock.method(SchoolClaim, 'create', async (values: unknown) => {
      createValues = values as Record<string, unknown>;
      return { id: 'claim-1', ...(values as Record<string, unknown>) };
    });
    mock.method(SchoolClaim, 'findByPk', async () => claimRecord({ id: 'claim-1' }));
    mock.method(AuditLog, 'create', async (values: unknown) => {
      auditValues = values as Record<string, unknown>;
      return { id: 'audit-1' };
    });

    const result = await new ClaimService().submit('school-1', claimant.id, input);

    assert.equal(result.id, 'claim-1');
    assert.equal(createValues?.status, 'pending');
    assert.equal(createValues?.claimantId, claimant.id);
    assert.equal(createValues?.nationalId, input.nationalId);
    assert.equal(auditValues?.action, 'school_claim.submitted');
    const serializedAudit = JSON.stringify(auditValues);
    assert.equal(serializedAudit.includes(input.nationalId), false);
    assert.equal(serializedAudit.includes(input.contactPhone ?? ''), false);
    assert.equal(serializedAudit.includes(input.fullName), false);
    assert.equal(serializedAudit.includes('secret.pdf'), false);
  });

  it('rejects duplicate active claims without creating a new record', async () => {
    let createCalled = false;
    mock.method(School, 'findByPk', async () => ({ id: 'school-1' }));
    mock.method(SchoolClaim, 'findOne', async () => ({ status: 'pending' }));
    mock.method(SchoolClaim, 'create', async () => {
      createCalled = true;
      return {};
    });

    await assert.rejects(
      () => new ClaimService().submit('school-1', claimant.id, input),
      (error: unknown) => error instanceof AppError && error.statusCode === 409,
    );
    assert.equal(createCalled, false);
  });

  it('rejects a claim for a missing school', async () => {
    mock.method(School, 'findByPk', async () => null);

    await assert.rejects(
      () => new ClaimService().submit('missing-school', claimant.id, input),
      (error: unknown) => error instanceof AppError && error.statusCode === 404,
    );
  });

  it('approves a pending claim and records decision history and audit', async () => {
    const claim = claimRecord();
    let decisionValues: Record<string, unknown> | undefined;
    let auditValues: Record<string, unknown> | undefined;
    let saved = false;

    mock.method(SchoolClaim, 'findByPk', async () => claim);
    Object.assign(claim, {
      save: async () => {
        saved = true;
        return claim;
      },
    });
    mock.method(SchoolClaimDecision, 'create', async (values: unknown) => {
      decisionValues = values as Record<string, unknown>;
      return { id: 'decision-1', ...(values as Record<string, unknown>) };
    });
    mock.method(AuditLog, 'create', async (values: unknown) => {
      auditValues = values as Record<string, unknown>;
      return { id: 'audit-1' };
    });

    await new ClaimService().decide('claim-1', admin, {
      status: 'approved',
      reason: 'Documents verified',
    });

    assert.equal(saved, true);
    assert.equal(claim.status, 'approved');
    assert.equal(claim.reviewedBy, admin.id);
    assert.equal(claim.decisionReason, 'Documents verified');
    assert.equal(decisionValues?.decision, 'approved');
    assert.equal(decisionValues?.actorId, admin.id);
    assert.equal(decisionValues?.reason, 'Documents verified');
    assert.equal(auditValues?.action, 'school_claim.approved');
    assert.equal(auditValues?.actorId, admin.id);
    assert.equal(auditValues?.actorRole, 'admin');
    assert.equal(JSON.stringify(auditValues).includes('Documents verified'), false);
  });

  it('prevents deciding a claim twice', async () => {
    mock.method(SchoolClaim, 'findByPk', async () => claimRecord({ status: 'rejected' }));

    await assert.rejects(
      () => new ClaimService().decide('claim-1', admin, { status: 'approved' }),
      (error: unknown) => error instanceof AppError && error.statusCode === 409,
    );
  });

  it('returns the latest claim for the claimant or 404', async () => {
    mock.method(SchoolClaim, 'findOne', async () => claimRecord({ id: 'claim-1' }));
    const claim = await new ClaimService().getLatestForClaimant('school-1', claimant.id);
    assert.equal(claim.id, 'claim-1');

    mock.restoreAll();
    mock.method(SchoolClaim, 'findOne', async () => null);
    await assert.rejects(
      () => new ClaimService().getLatestForClaimant('school-1', claimant.id),
      (error: unknown) => error instanceof AppError && error.statusCode === 404,
    );
  });

  it('serializes claim identity and documents for authorized viewers', () => {
    const serialized = serializeSchoolClaim(claimRecord());
    assert.equal(serialized.nationalId, input.nationalId);
    assert.deepEqual(serialized.supportingDocuments, input.supportingDocuments);
  });
});

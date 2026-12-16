import '../../../helpers/test-env.js';

import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it, mock } from 'node:test';

const { CriteriaService } = await import('../../../../src/modules/evaluations/criteria.service.js');
const { default: sequelize } = await import('../../../../src/config/database.config.js');
const {
  AuditLog,
  EvaluationCategory,
  EvaluationCriterion,
} = await import('../../../../src/database/models/index.js');
const { AppError } = await import('../../../../src/utils/app-error.js');

const admin = {
  id: '22222222-2222-4222-8222-222222222222',
  sub: '22222222-2222-4222-8222-222222222222',
  role: 'admin' as const,
  roles: ['admin'],
  permissions: [],
};

const category = (overrides: Record<string, unknown> = {}) => ({
  id: 'category-1',
  code: 'academic',
  name: 'Academic',
  description: null,
  weight: 40,
  isActive: true,
  save: async () => undefined,
  ...overrides,
});

const criterion = (overrides: Record<string, unknown> = {}) => ({
  id: 'criterion-1',
  categoryId: 'category-1',
  code: 'quality',
  name: 'Quality',
  description: null,
  dataType: 'numeric',
  minScore: 0,
  maxScore: 100,
  weight: 30,
  version: 1,
  isActive: true,
  category: category(),
  save: async () => undefined,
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

describe('CriteriaService categories', () => {
  it('validates that active category weights do not exceed 100', async () => {
    let createCalled = false;
    mock.method(EvaluationCategory, 'findOne', async () => null);
    mock.method(EvaluationCategory, 'findAll', async () => [{ id: 'other', weight: 80 }]);
    mock.method(EvaluationCategory, 'create', async () => {
      createCalled = true;
      return category();
    });

    await assert.rejects(
      () =>
        new CriteriaService().createCategory(
          { code: 'new_category', name: 'New', weight: 30 },
          admin,
        ),
      (error: unknown) => error instanceof AppError && error.statusCode === 400,
    );
    assert.equal(createCalled, false);
  });

  it('creates a category and records an audit entry', async () => {
    let auditValues: Record<string, unknown> | undefined;
    mock.method(EvaluationCategory, 'findOne', async () => null);
    mock.method(EvaluationCategory, 'findAll', async () => []);
    mock.method(EvaluationCategory, 'create', async (values: unknown) => ({
      id: 'category-new',
      ...(values as Record<string, unknown>),
    }));
    mock.method(EvaluationCategory, 'findByPk', async () => category({ id: 'category-new' }));
    mock.method(AuditLog, 'create', async (values: unknown) => {
      auditValues = values as Record<string, unknown>;
      return { id: 'audit-1' };
    });

    const created = await new CriteriaService().createCategory(
      { code: 'facilities', name: 'Facilities', weight: 20, description: 'Internal note' },
      admin,
    );

    assert.equal(created.id, 'category-new');
    assert.equal(auditValues?.action, 'evaluation_category.created');
    assert.equal(JSON.stringify(auditValues).includes('Internal note'), false);
  });
});

describe('CriteriaService criteria versioning', () => {
  it('rejects duplicate criterion codes', async () => {
    mock.method(EvaluationCriterion, 'findOne', async () => ({ id: 'existing' }));

    await assert.rejects(
      () =>
        new CriteriaService().createCriterion(
          {
            categoryId: 'category-1',
            code: 'quality',
            name: 'Quality',
            dataType: 'numeric',
            minScore: 0,
            maxScore: 100,
            weight: 20,
          },
          admin,
        ),
      (error: unknown) => error instanceof AppError && error.statusCode === 409,
    );
  });

  it('rejects criterion weights that would exceed 100 in a category', async () => {
    mock.method(EvaluationCriterion, 'findOne', async () => null);
    mock.method(EvaluationCategory, 'findByPk', async () => category());
    mock.method(EvaluationCriterion, 'findAll', async () => [{ id: 'existing', weight: 80 }]);

    await assert.rejects(
      () =>
        new CriteriaService().createCriterion(
          {
            categoryId: 'category-1',
            code: 'quality',
            name: 'Quality',
            dataType: 'numeric',
            minScore: 0,
            maxScore: 100,
            weight: 30,
          },
          admin,
        ),
      (error: unknown) => error instanceof AppError && error.statusCode === 400,
    );
  });

  it('creates criterion version 1 for a valid definition', async () => {
    let createdValues: Record<string, unknown> | undefined;
    let auditValues: Record<string, unknown> | undefined;
    mock.method(EvaluationCriterion, 'findOne', async () => null);
    mock.method(EvaluationCategory, 'findByPk', async () => category());
    mock.method(EvaluationCriterion, 'findAll', async () => []);
    mock.method(EvaluationCriterion, 'create', async (values: unknown) => {
      createdValues = values as Record<string, unknown>;
      return { id: 'criterion-new', ...(values as Record<string, unknown>) };
    });
    mock.method(EvaluationCriterion, 'findByPk', async () =>
      criterion({ id: 'criterion-new', version: 1 }),
    );
    mock.method(AuditLog, 'create', async (values: unknown) => {
      auditValues = values as Record<string, unknown>;
      return { id: 'audit-1' };
    });

    const created = await new CriteriaService().createCriterion(
      {
        categoryId: 'category-1',
        code: 'quality',
        name: 'Quality',
        dataType: 'numeric',
        minScore: 0,
        maxScore: 100,
        weight: 30,
      },
      admin,
    );

    assert.equal(created.id, 'criterion-new');
    assert.equal(createdValues?.version, 1);
    assert.equal(createdValues?.isActive, true);
    assert.equal(auditValues?.action, 'evaluation_criterion.created');
  });

  it('creates a new criterion version and deactivates older versions on update', async () => {
    const current = criterion({ id: 'criterion-v1', version: 1 });
    let createdValues: Record<string, unknown> | undefined;
    let updateArgs: unknown[] | undefined;
    let auditValues: Record<string, unknown> | undefined;

    mock.method(EvaluationCriterion, 'findByPk', async (id: unknown) => {
      if (id === 'criterion-v1') return current;
      return criterion({ id: 'criterion-v2', version: 2, name: 'Updated Quality' });
    });
    mock.method(EvaluationCriterion, 'findOne', async () => current);
    mock.method(EvaluationCategory, 'findByPk', async () => category());
    mock.method(EvaluationCriterion, 'findAll', async () => []);
    mock.method(EvaluationCriterion, 'update', async (...args: unknown[]) => {
      updateArgs = args;
      return [1];
    });
    mock.method(EvaluationCriterion, 'create', async (values: unknown) => {
      createdValues = values as Record<string, unknown>;
      return { id: 'criterion-v2', ...(values as Record<string, unknown>) };
    });
    mock.method(AuditLog, 'create', async (values: unknown) => {
      auditValues = values as Record<string, unknown>;
      return { id: 'audit-1' };
    });

    const updated = await new CriteriaService().updateCriterion(
      'criterion-v1',
      { name: 'Updated Quality', weight: 40 },
      admin,
    );

    assert.equal(updated.id, 'criterion-v2');
    assert.equal(createdValues?.version, 2);
    assert.equal(createdValues?.name, 'Updated Quality');
    assert.equal(createdValues?.weight, 40);
    assert.equal(createdValues?.isActive, true);
    assert.deepEqual((updateArgs?.[0] as Record<string, unknown>).isActive, false);
    assert.equal(auditValues?.action, 'evaluation_criterion.updated');
    assert.equal(
      (auditValues?.metadata as Record<string, unknown>)?.previousVersion,
      1,
    );
  });

  it('rejects updating an older criterion version', async () => {
    const current = criterion({ id: 'criterion-v1', version: 1 });
    mock.method(EvaluationCriterion, 'findByPk', async () => current);
    mock.method(EvaluationCriterion, 'findOne', async () => ({ id: 'criterion-v2' }));

    await assert.rejects(
      () => new CriteriaService().updateCriterion('criterion-v1', { weight: 10 }, admin),
      (error: unknown) => error instanceof AppError && error.statusCode === 409,
    );
  });

  it('rejects invalid merged score ranges when changing data type', async () => {
    const current = criterion({ dataType: 'numeric', minScore: 0, maxScore: 100 });
    mock.method(EvaluationCriterion, 'findByPk', async () => current);
    mock.method(EvaluationCriterion, 'findOne', async () => current);
    mock.method(EvaluationCategory, 'findByPk', async () => category());
    mock.method(EvaluationCriterion, 'findAll', async () => []);

    await assert.rejects(
      () =>
        new CriteriaService().updateCriterion(
          'criterion-1',
          { dataType: 'boolean' },
          admin,
        ),
      (error: unknown) => error instanceof AppError && error.statusCode === 400,
    );
  });

  it('deactivates criteria instead of deleting historical rows', async () => {
    const current = criterion();
    let auditValues: Record<string, unknown> | undefined;
    mock.method(EvaluationCriterion, 'findByPk', async () => current);
    mock.method(AuditLog, 'create', async (values: unknown) => {
      auditValues = values as Record<string, unknown>;
      return { id: 'audit-1' };
    });

    const result = await new CriteriaService().deactivateCriterion('criterion-1', admin);

    assert.equal(result.isActive, false);
    assert.equal(auditValues?.action, 'evaluation_criterion.deactivated');
  });
});

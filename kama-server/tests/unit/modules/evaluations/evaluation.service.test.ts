import '../../../helpers/test-env.js';

import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it, mock } from 'node:test';

const { EvaluationService } = await import(
  '../../../../src/modules/evaluations/evaluation.service.js'
);
const { default: sequelize } = await import('../../../../src/config/database.config.js');
const {
  AuditLog,
  EvaluationCriterion,
  EvaluationScore,
  School,
  SchoolEvaluation,
} = await import('../../../../src/database/models/index.js');
const { AppError } = await import('../../../../src/utils/app-error.js');

const evaluator = {
  id: '11111111-1111-4111-8111-111111111111',
  sub: '11111111-1111-4111-8111-111111111111',
  role: 'evaluator' as const,
  roles: ['evaluator'],
  permissions: [],
};

const admin = {
  id: '22222222-2222-4222-8222-222222222222',
  sub: '22222222-2222-4222-8222-222222222222',
  role: 'admin' as const,
  roles: ['admin'],
  permissions: [],
};

const snapshot = [
  {
    criterionId: 'criterion-1',
    criterionCode: 'quality',
    criterionName: 'Quality',
    criterionVersion: 1,
    categoryId: 'category-1',
    categoryCode: 'academic',
    categoryName: 'Academic',
    categoryWeight: 100,
    dataType: 'numeric',
    minScore: 0,
    maxScore: 10,
    weight: 100,
  },
];

const criterionModel = () => ({
  id: 'criterion-1',
  categoryId: 'category-1',
  code: 'quality',
  name: 'Quality',
  version: 1,
  dataType: 'numeric',
  minScore: 0,
  maxScore: 10,
  weight: 100,
  isActive: true,
  get: (key: string) =>
    key === 'category'
      ? {
          id: 'category-1',
          code: 'academic',
          name: 'Academic',
          weight: 100,
          isActive: true,
        }
      : undefined,
});

const evaluationRecord = (overrides: Record<string, unknown> = {}) => ({
  id: 'eval-1',
  schoolId: 'school-1',
  evaluatorId: evaluator.id,
  criteriaVersion: 1,
  criteriaSnapshot: snapshot,
  status: 'draft',
  notes: null,
  totalScore: null,
  submittedAt: null,
  reviewedAt: null,
  reviewedBy: null,
  reviewNotes: null,
  scores: [],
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

describe('EvaluationService creation and retrieval', () => {
  it('creates a draft snapshot fixed to active criteria and validates scores', async () => {
    let evaluationValues: Record<string, unknown> | undefined;
    let scoreRows: Record<string, unknown>[] | undefined;
    let auditValues: Record<string, unknown> | undefined;

    mock.method(School, 'findByPk', async () => ({ id: 'school-1' }));
    mock.method(EvaluationCriterion, 'findAll', async () => [criterionModel()]);
    mock.method(SchoolEvaluation, 'create', async (values: unknown) => {
      evaluationValues = values as Record<string, unknown>;
      return { id: 'eval-1', ...(values as Record<string, unknown>) };
    });
    mock.method(EvaluationScore, 'bulkCreate', async (rows: unknown) => {
      scoreRows = rows as Record<string, unknown>[];
      return rows;
    });
    mock.method(AuditLog, 'create', async (values: unknown) => {
      auditValues = values as Record<string, unknown>;
      return { id: 'audit-1' };
    });
    mock.method(SchoolEvaluation, 'findByPk', async () =>
      evaluationRecord({
        scores: (scoreRows ?? []).map((row, index) => ({ id: `score-${index}`, ...row })),
      }),
    );

    const evaluation = await new EvaluationService().create('school-1', evaluator, {
      notes: 'Private evaluator note',
      scores: [{ criterionId: 'criterion-1', score: 8, comment: 'Private comment' }],
    });

    assert.equal(evaluation.id, 'eval-1');
    assert.equal(evaluationValues?.status, 'draft');
    assert.equal(evaluationValues?.criteriaVersion, 1);
    assert.equal((evaluationValues?.criteriaSnapshot as unknown[]).length, 1);
    assert.equal(scoreRows?.length, 1);
    assert.equal(scoreRows?.[0].score, 8);
    assert.equal(scoreRows?.[0].criterionVersion, 1);
    assert.equal(auditValues?.action, 'school_evaluation.created');
    const auditText = JSON.stringify(auditValues);
    assert.equal(auditText.includes('Private evaluator note'), false);
    assert.equal(auditText.includes('Private comment'), false);
  });

  it('rejects a score outside the snapshot criterion range', async () => {
    let createCalled = false;
    mock.method(School, 'findByPk', async () => ({ id: 'school-1' }));
    mock.method(EvaluationCriterion, 'findAll', async () => [criterionModel()]);
    mock.method(SchoolEvaluation, 'create', async () => {
      createCalled = true;
      return {};
    });

    await assert.rejects(
      () =>
        new EvaluationService().create('school-1', evaluator, {
          scores: [{ criterionId: 'criterion-1', score: 11 }],
        }),
      (error: unknown) => error instanceof AppError && error.statusCode === 400,
    );
    assert.equal(createCalled, false);
  });

  it('enforces evaluation read authorization', async () => {
    mock.method(SchoolEvaluation, 'findByPk', async () =>
      evaluationRecord({ evaluatorId: 'another-evaluator' }),
    );

    await assert.rejects(
      () => new EvaluationService().getById('eval-1', evaluator),
      (error: unknown) => error instanceof AppError && error.statusCode === 403,
    );
  });
});

describe('EvaluationService draft editing and submission', () => {
  it('allows the owner to edit draft scores and notes', async () => {
    const evaluation = evaluationRecord();
    const scoreRow = {
      criterionId: 'criterion-1',
      score: null,
      comment: null,
      save: async () => undefined,
    };
    let auditValues: Record<string, unknown> | undefined;

    mock.method(SchoolEvaluation, 'findByPk', async () => evaluation);
    mock.method(EvaluationScore, 'findAll', async () => [scoreRow]);
    mock.method(AuditLog, 'create', async (values: unknown) => {
      auditValues = values as Record<string, unknown>;
      return { id: 'audit-1' };
    });

    await new EvaluationService().update('eval-1', evaluator, {
      notes: 'Updated private note',
      scores: [{ criterionId: 'criterion-1', score: 9, comment: 'Updated comment' }],
    });

    assert.equal(evaluation.notes, 'Updated private note');
    assert.equal(scoreRow.score, 9);
    assert.equal(scoreRow.comment, 'Updated comment');
    assert.equal(auditValues?.action, 'school_evaluation.updated');
    assert.equal(JSON.stringify(auditValues).includes('Updated private note'), false);
    assert.equal(JSON.stringify(auditValues).includes('Updated comment'), false);
  });

  it('prevents other evaluators from modifying a draft', async () => {
    mock.method(SchoolEvaluation, 'findByPk', async () =>
      evaluationRecord({ evaluatorId: 'another-evaluator' }),
    );

    await assert.rejects(
      () => new EvaluationService().update('eval-1', evaluator, { notes: 'Attempt' }),
      (error: unknown) => error instanceof AppError && error.statusCode === 403,
    );
  });

  it('does not allow approved evaluations to be modified', async () => {
    mock.method(SchoolEvaluation, 'findByPk', async () =>
      evaluationRecord({ status: 'approved' }),
    );

    await assert.rejects(
      () => new EvaluationService().update('eval-1', evaluator, { notes: 'Attempt' }),
      (error: unknown) => error instanceof AppError && error.statusCode === 409,
    );
  });

  it('submits a complete draft and persists the weighted score', async () => {
    const evaluation = evaluationRecord();
    let auditValues: Record<string, unknown> | undefined;

    mock.method(SchoolEvaluation, 'findByPk', async () => evaluation);
    mock.method(EvaluationScore, 'findAll', async () => [
      { criterionId: 'criterion-1', score: 8 },
    ]);
    mock.method(AuditLog, 'create', async (values: unknown) => {
      auditValues = values as Record<string, unknown>;
      return { id: 'audit-1' };
    });

    await new EvaluationService().submit('eval-1', evaluator);

    assert.equal(evaluation.status, 'submitted');
    assert.equal(evaluation.totalScore, 80);
    assert.ok(evaluation.submittedAt instanceof Date);
    assert.equal(auditValues?.action, 'school_evaluation.submitted');
    assert.equal((auditValues?.metadata as Record<string, unknown>)?.totalScore, 80);
  });

  it('rejects submission when any snapshot criterion is unscored', async () => {
    let saved = false;
    const evaluation = evaluationRecord({
      save: async () => {
        saved = true;
        return true;
      },
    });
    mock.method(SchoolEvaluation, 'findByPk', async () => evaluation);
    mock.method(EvaluationScore, 'findAll', async () => [
      { criterionId: 'criterion-1', score: null },
    ]);

    await assert.rejects(
      () => new EvaluationService().submit('eval-1', evaluator),
      (error: unknown) => error instanceof AppError && error.statusCode === 400,
    );
    assert.equal(saved, false);
  });
});

describe('EvaluationService review workflow', () => {
  it('approves a submitted evaluation with reviewer metadata and audit', async () => {
    const evaluation = evaluationRecord({ status: 'submitted', totalScore: 80 });
    let auditValues: Record<string, unknown> | undefined;

    mock.method(SchoolEvaluation, 'findByPk', async () => evaluation);
    mock.method(AuditLog, 'create', async (values: unknown) => {
      auditValues = values as Record<string, unknown>;
      return { id: 'audit-1' };
    });

    await new EvaluationService().review('eval-1', admin, {
      status: 'approved',
      reviewNotes: 'Private review note',
    });

    assert.equal(evaluation.status, 'approved');
    assert.equal(evaluation.reviewedBy, admin.id);
    assert.ok(evaluation.reviewedAt instanceof Date);
    assert.equal(evaluation.reviewNotes, 'Private review note');
    assert.equal(auditValues?.action, 'school_evaluation.approved');
    assert.equal(JSON.stringify(auditValues).includes('Private review note'), false);
  });

  it('rejects reviewing an evaluation that is not submitted', async () => {
    mock.method(SchoolEvaluation, 'findByPk', async () => evaluationRecord({ status: 'draft' }));

    await assert.rejects(
      () => new EvaluationService().review('eval-1', admin, { status: 'approved' }),
      (error: unknown) => error instanceof AppError && error.statusCode === 409,
    );
  });
});

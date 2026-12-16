import '../../../helpers/test-env.js';

import assert from 'node:assert/strict';
import { afterEach, describe, it, mock } from 'node:test';

const { School, SchoolEvaluation, SchoolEvaluationStatus } = await import(
  '../../../../src/database/models/index.js'
);
const { SchoolRankingService } = await import(
  '../../../../src/modules/rankings/ranking.service.js'
);
const { AppError } = await import('../../../../src/utils/app-error.js');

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
    maxScore: 100,
    weight: 100,
  },
];

const evaluation = (
  id: string,
  school: { id: string; name: string; slug: string },
  score: number | null,
  reviewedAt: string,
  createdAt = reviewedAt,
) => ({
  id,
  schoolId: school.id,
  criteriaVersion: 1,
  criteriaSnapshot: snapshot,
  status: SchoolEvaluationStatus.APPROVED,
  reviewedAt,
  submittedAt: reviewedAt,
  createdAt,
  school,
  scores: [
    {
      criterionId: 'criterion-1',
      score,
    },
  ],
});

afterEach(() => {
  mock.restoreAll();
});

describe('SchoolRankingService', () => {
  it('ranks only approved evaluations with valid scores and deterministic ties', async () => {
    let receivedWhere: Record<string, unknown> | undefined;
    const schools = {
      zeta: { id: 'school-a', name: 'Zeta School', slug: 'zeta-school' },
      beta: { id: 'school-b', name: 'Beta School', slug: 'beta-school' },
      alpha: { id: 'school-c', name: 'alpha school', slug: 'alpha-school' },
      top: { id: 'school-e', name: 'Top School', slug: 'top-school' },
      invalid: { id: 'school-d', name: 'Invalid School', slug: 'invalid-school' },
    };

    mock.method(SchoolEvaluation, 'findAll', async (options: unknown) => {
      receivedWhere = (options as { where?: Record<string, unknown> }).where;
      return [
        evaluation('eval-a-latest', schools.zeta, 80, '2026-02-01T00:00:00.000Z'),
        evaluation('eval-a-old', schools.zeta, 50, '2026-01-01T00:00:00.000Z'),
        evaluation('eval-b', schools.beta, 80, '2026-02-01T00:00:00.000Z'),
        evaluation('eval-c', schools.alpha, 80, '2026-02-01T00:00:00.000Z'),
        evaluation('eval-e', schools.top, 90, '2026-02-01T00:00:00.000Z'),
        evaluation('eval-invalid', schools.invalid, null, '2026-02-01T00:00:00.000Z'),
      ];
    });

    const service = new SchoolRankingService();
    const firstPage = await service.getRankings({ page: 1, limit: 2 });

    assert.deepEqual(receivedWhere, { status: SchoolEvaluationStatus.APPROVED });
    assert.equal(firstPage.pagination.total, 4);
    assert.equal(firstPage.pagination.pages, 2);
    assert.deepEqual(
      firstPage.items.map((item) => ({ rank: item.rank, schoolId: item.schoolId, score: item.totalScore })),
      [
        { rank: 1, schoolId: 'school-e', score: 90 },
        { rank: 2, schoolId: 'school-c', score: 80 },
      ],
    );

    const all = await service.getRankings({ page: 1, limit: 20 });
    assert.deepEqual(
      all.items.map((item) => [item.rank, item.schoolId]),
      [
        [1, 'school-e'],
        [2, 'school-c'],
        [3, 'school-b'],
        [4, 'school-a'],
      ],
    );
    const latestForZeta = all.items.find((item) => item.schoolId === 'school-a');
    assert.equal(latestForZeta?.evaluationId, 'eval-a-latest');
    assert.equal(latestForZeta?.categoryScores[0]?.score, 80);
  });

  it('returns an explicit unranked response for schools without valid evaluations', async () => {
    mock.method(SchoolEvaluation, 'findAll', async () => []);
    mock.method(School, 'findByPk', async () => ({
      id: 'school-1',
      name: 'Unranked School',
      slug: 'unranked-school',
    }));

    const result = await new SchoolRankingService().getSchoolRanking('school-1');

    assert.equal(result.ranked, false);
    assert.equal(result.rank, null);
    assert.equal(result.totalScore, null);
    assert.equal(result.reason, 'No approved evaluation with valid scores');
  });

  it('returns the school rank when a valid approved evaluation exists', async () => {
    const school = { id: 'school-1', name: 'Ranked School', slug: 'ranked-school' };
    mock.method(School, 'findByPk', async () => school);
    mock.method(SchoolEvaluation, 'findAll', async () => [
      evaluation('eval-1', school, 75, '2026-02-01T00:00:00.000Z'),
    ]);

    const result = await new SchoolRankingService().getSchoolRanking('school-1');

    assert.equal(result.ranked, true);
    if (result.ranked) {
      assert.equal(result.rank, 1);
      assert.equal(result.totalScore, 75);
    }
  });

  it('throws 404 when the school does not exist', async () => {
    mock.method(School, 'findByPk', async () => null);

    await assert.rejects(
      () => new SchoolRankingService().getSchoolRanking('missing-school'),
      (error: unknown) => error instanceof AppError && error.statusCode === 404,
    );
  });
});

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import type { CriterionSnapshot } from '../../../src/database/models/school-evaluation.model.js';
import {
  computeEvaluationScores,
  normalizeCriterionScore,
  roundScore,
  validateCriterionScore,
} from '../../../src/utils/evaluation-score.util.js';

const criterion = (overrides: Partial<CriterionSnapshot>): CriterionSnapshot => ({
  criterionId: 'criterion-1',
  criterionCode: 'criterion_1',
  criterionName: 'Criterion 1',
  criterionVersion: 1,
  categoryId: 'category-a',
  categoryCode: 'category_a',
  categoryName: 'Category A',
  categoryWeight: 100,
  dataType: 'numeric',
  minScore: 0,
  maxScore: 100,
  weight: 100,
  ...overrides,
});

describe('evaluation score utilities', () => {
  it('normalizes weighted criteria and categories deterministically', () => {
    const snapshot = [
      criterion({
        criterionId: 'c1',
        criterionCode: 'c1',
        categoryId: 'category-a',
        categoryCode: 'category_a',
        categoryWeight: 60,
        minScore: 0,
        maxScore: 10,
        weight: 60,
      }),
      criterion({
        criterionId: 'c2',
        criterionCode: 'c2',
        categoryId: 'category-a',
        categoryCode: 'category_a',
        categoryWeight: 60,
        dataType: 'boolean',
        minScore: 0,
        maxScore: 1,
        weight: 40,
      }),
      criterion({
        criterionId: 'c3',
        criterionCode: 'c3',
        categoryId: 'category-b',
        categoryCode: 'category_b',
        categoryName: 'Category B',
        categoryWeight: 40,
        minScore: 0,
        maxScore: 100,
        weight: 100,
      }),
    ];

    const result = computeEvaluationScores(snapshot, [
      { criterionId: 'c3', score: 50 },
      { criterionId: 'c1', score: 8 },
      { criterionId: 'c2', score: 1 },
    ]);

    assert.equal(result.totalScore, 72.8);
    assert.deepEqual(result.categoryScores, [
      {
        categoryId: 'category-a',
        categoryCode: 'category_a',
        categoryName: 'Category A',
        weight: 60,
        score: 88,
      },
      {
        categoryId: 'category-b',
        categoryCode: 'category_b',
        categoryName: 'Category B',
        weight: 40,
        score: 50,
      },
    ]);
  });

  it('rejects missing, out-of-range and invalid boolean scores', () => {
    const numeric = criterion({ minScore: 0, maxScore: 10 });
    const boolean = criterion({ dataType: 'boolean', minScore: 0, maxScore: 1 });

    assert.equal(validateCriterionScore(numeric, 5), null);
    assert.match(validateCriterionScore(numeric, 11) ?? '', /between/);
    assert.equal(validateCriterionScore(boolean, 1), null);
    assert.match(validateCriterionScore(boolean, 0.5) ?? '', /0 or 1/);

    assert.throws(
      () => computeEvaluationScores([numeric], []),
      /Missing score for criterion criterion_1/,
    );
    assert.throws(
      () => computeEvaluationScores([numeric], [{ criterionId: 'criterion-1', score: null }]),
      /Missing score/,
    );
    assert.throws(() => computeEvaluationScores([], []), /snapshot is empty/);
  });

  it('rounds normalized scores and totals to two decimals', () => {
    assert.equal(roundScore(72.845), 72.85);
    assert.ok(Math.abs(normalizeCriterionScore(1, 0, 3) - 100 / 3) < 1e-9);
    const snapshot = [criterion({ minScore: 0, maxScore: 3, weight: 100 })];
    const result = computeEvaluationScores(snapshot, [{ criterionId: 'criterion-1', score: 1 }]);
    assert.equal(result.totalScore, 33.33);
  });
});

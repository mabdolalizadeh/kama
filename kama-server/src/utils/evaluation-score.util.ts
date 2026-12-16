import type { CriterionSnapshot } from '../database/models/school-evaluation.model.js';

export interface CriterionScoreInput {
  criterionId: string;
  score: number | null;
}

export interface CategoryScoreResult {
  categoryId: string;
  categoryCode: string;
  categoryName: string;
  weight: number;
  score: number;
}

export interface EvaluationScoreResult {
  totalScore: number;
  categoryScores: CategoryScoreResult[];
}

export const roundScore = (value: number): number =>
  Math.round((value + Number.EPSILON) * 100) / 100;

export const normalizeCriterionScore = (score: number, minScore: number, maxScore: number): number => {
  if (maxScore === minScore) {
    return score >= maxScore ? 100 : 0;
  }

  return ((score - minScore) / (maxScore - minScore)) * 100;
};

export const validateCriterionScore = (
  criterion: Pick<CriterionSnapshot, 'dataType' | 'minScore' | 'maxScore'>,
  score: number,
): string | null => {
  if (typeof score !== 'number' || !Number.isFinite(score)) {
    return 'Score must be a finite number';
  }

  if (criterion.dataType === 'boolean' && score !== 0 && score !== 1) {
    return 'Boolean criterion scores must be 0 or 1';
  }

  if (score < criterion.minScore || score > criterion.maxScore) {
    return `Score must be between ${criterion.minScore} and ${criterion.maxScore}`;
  }

  return null;
};

/**
 * Deterministic scoring formula shared by evaluation submission and ranking.
 *
 * Criterion scores are normalized to 0..100 against their snapshot range, then
 * averaged inside their category using criterion weights. Category scores are
 * averaged using category weights. All outputs are rounded to two decimals so
 * persisted totals and ranking comparisons are stable.
 */
export const computeEvaluationScores = (
  snapshot: readonly CriterionSnapshot[],
  scores: readonly CriterionScoreInput[],
): EvaluationScoreResult => {
  if (snapshot.length === 0) {
    throw new Error('Evaluation criteria snapshot is empty');
  }

  const scoreByCriterion = new Map<string, number>();
  for (const item of scores) {
    if (item.score === null) {
      continue;
    }
    scoreByCriterion.set(item.criterionId, item.score);
  }

  const categoryBuckets = new Map<
    string,
    {
      categoryId: string;
      categoryCode: string;
      categoryName: string;
      categoryWeight: number;
      weightedScoreSum: number;
      weightSum: number;
    }
  >();

  for (const criterion of snapshot) {
    const rawScore = scoreByCriterion.get(criterion.criterionId);
    if (rawScore === undefined) {
      throw new Error(`Missing score for criterion ${criterion.criterionCode}`);
    }

    const validationError = validateCriterionScore(criterion, rawScore);
    if (validationError) {
      throw new Error(`${criterion.criterionCode}: ${validationError}`);
    }

    if (criterion.weight <= 0 || criterion.categoryWeight <= 0) {
      throw new Error(`Invalid weight for criterion ${criterion.criterionCode}`);
    }

    const normalized = normalizeCriterionScore(rawScore, criterion.minScore, criterion.maxScore);
    const signalWeight = criterion.weight;
    const categoryKey = criterion.categoryId;
    const bucket = categoryBuckets.get(categoryKey) ?? {
      categoryId: criterion.categoryId,
      categoryCode: criterion.categoryCode,
      categoryName: criterion.categoryName,
      categoryWeight: criterion.categoryWeight,
      weightedScoreSum: 0,
      weightSum: 0,
    };

    bucket.weightedScoreSum += normalized * signalWeight;
    bucket.weightSum += signalWeight;
    categoryBuckets.set(categoryKey, bucket);
  }

  let totalWeightedCategoryScore = 0;
  let totalCategoryWeight = 0;
  const categoryScores: CategoryScoreResult[] = [];

  for (const bucket of categoryBuckets.values()) {
    if (bucket.weightSum <= 0) {
      throw new Error(`Category ${bucket.categoryCode} has no valid criterion weight`);
    }

    const categoryScore = bucket.weightedScoreSum / bucket.weightSum;
    categoryScores.push({
      categoryId: bucket.categoryId,
      categoryCode: bucket.categoryCode,
      categoryName: bucket.categoryName,
      weight: roundScore(bucket.categoryWeight),
      score: roundScore(categoryScore),
    });
    totalWeightedCategoryScore += categoryScore * bucket.categoryWeight;
    totalCategoryWeight += bucket.categoryWeight;
  }

  if (totalCategoryWeight <= 0) {
    throw new Error('Evaluation has no valid category weight');
  }

  categoryScores.sort((left, right) => {
    if (left.categoryCode !== right.categoryCode) {
      return left.categoryCode < right.categoryCode ? -1 : 1;
    }
    return left.categoryId < right.categoryId ? -1 : left.categoryId > right.categoryId ? 1 : 0;
  });

  return {
    totalScore: roundScore(totalWeightedCategoryScore / totalCategoryWeight),
    categoryScores,
  };
};

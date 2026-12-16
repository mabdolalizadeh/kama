type PlainRecord = Record<string, unknown>;

interface WithToJSON {
  toJSON?: () => PlainRecord;
}

const toPlain = (value: unknown): PlainRecord => {
  if (!value || typeof value !== 'object') {
    return {};
  }
  const candidate = value as WithToJSON;
  return typeof candidate.toJSON === 'function' ? candidate.toJSON() : (value as PlainRecord);
};

const numberValue = (value: unknown): number => Number(value);
const nullableNumber = (value: unknown): number | null =>
  value === null || value === undefined ? null : Number(value);

const serializeScore = (value: unknown): PlainRecord => {
  const score = toPlain(value);
  return {
    id: score.id,
    evaluationId: score.evaluationId,
    criterionId: score.criterionId,
    criterionCode: score.criterionCode,
    criterionName: score.criterionName,
    criterionVersion: numberValue(score.criterionVersion),
    categoryId: score.categoryId,
    categoryCode: score.categoryCode,
    categoryName: score.categoryName,
    categoryWeight: numberValue(score.categoryWeight),
    dataType: score.dataType,
    minScore: numberValue(score.minScore),
    maxScore: numberValue(score.maxScore),
    weight: numberValue(score.weight),
    score: nullableNumber(score.score),
    comment: (score.comment as string | null) ?? null,
  };
};

export const serializeSchoolEvaluation = (value: unknown): PlainRecord => {
  const evaluation = toPlain(value);
  const scores = Array.isArray(evaluation.scores)
    ? evaluation.scores.map((item) => serializeScore(item))
    : [];

  return {
    id: evaluation.id,
    schoolId: evaluation.schoolId,
    evaluatorId: evaluation.evaluatorId,
    criteriaVersion: numberValue(evaluation.criteriaVersion),
    criteriaSnapshot: Array.isArray(evaluation.criteriaSnapshot)
      ? evaluation.criteriaSnapshot
      : [],
    status: evaluation.status,
    notes: (evaluation.notes as string | null) ?? null,
    totalScore: nullableNumber(evaluation.totalScore),
    submittedAt: evaluation.submittedAt ?? null,
    reviewedAt: evaluation.reviewedAt ?? null,
    reviewedBy: evaluation.reviewedBy ?? null,
    reviewNotes: (evaluation.reviewNotes as string | null) ?? null,
    scores,
    createdAt: evaluation.createdAt ?? null,
    updatedAt: evaluation.updatedAt ?? null,
  };
};

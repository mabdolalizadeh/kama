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

export const serializeEvaluationCategory = (value: unknown): PlainRecord => {
  const category = toPlain(value);
  return {
    id: category.id,
    code: category.code,
    name: category.name,
    description: (category.description as string | null) ?? null,
    weight: numberValue(category.weight),
    isActive: category.isActive,
    createdAt: category.createdAt ?? null,
    updatedAt: category.updatedAt ?? null,
  };
};

export const serializeEvaluationCriterion = (value: unknown): PlainRecord => {
  const criterion = toPlain(value);
  const category = criterion.category ? toPlain(criterion.category) : null;

  return {
    id: criterion.id,
    categoryId: criterion.categoryId,
    category: category
      ? {
          id: category.id,
          code: category.code,
          name: category.name,
          weight: numberValue(category.weight),
          isActive: category.isActive,
        }
      : null,
    code: criterion.code,
    name: criterion.name,
    description: (criterion.description as string | null) ?? null,
    dataType: criterion.dataType,
    minScore: numberValue(criterion.minScore),
    maxScore: numberValue(criterion.maxScore),
    weight: numberValue(criterion.weight),
    version: numberValue(criterion.version),
    isActive: criterion.isActive,
    createdAt: criterion.createdAt ?? null,
    updatedAt: criterion.updatedAt ?? null,
  };
};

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

/**
 * Public review shape: only approved, non-deleted reviews are passed here.
 * Reviewer identity and moderation fields are intentionally omitted.
 */
export const serializePublicReview = (value: unknown): PlainRecord => {
  const review = toPlain(value);
  return {
    id: review.id,
    schoolId: review.schoolId,
    rating: Number(review.rating),
    title: (review.title as string | null) ?? null,
    content: review.content,
    createdAt: review.createdAt ?? null,
    updatedAt: review.updatedAt ?? null,
  };
};

export const serializeOwnReview = (value: unknown): PlainRecord => {
  const review = toPlain(value);
  return {
    id: review.id,
    schoolId: review.schoolId,
    userId: review.userId,
    rating: Number(review.rating),
    title: (review.title as string | null) ?? null,
    content: review.content,
    status: review.status,
    rejectionReason: (review.rejectionReason as string | null) ?? null,
    moderatedBy: review.moderatedBy ?? null,
    moderatedAt: review.moderatedAt ?? null,
    createdAt: review.createdAt ?? null,
    updatedAt: review.updatedAt ?? null,
  };
};

export const serializeAdminReview = serializeOwnReview;

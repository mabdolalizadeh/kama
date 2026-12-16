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

const serializeDecision = (value: unknown): PlainRecord => {
  const decision = toPlain(value);
  return {
    id: decision.id,
    actorId: decision.actorId,
    decision: decision.decision,
    reason: (decision.reason as string | null) ?? null,
    createdAt: decision.createdAt ?? null,
  };
};

/**
 * Claim representation for authorized viewers only (claimant or admin).
 * Identity fields and document references are returned here and nowhere else.
 */
export const serializeSchoolClaim = (value: unknown): PlainRecord => {
  const claim = toPlain(value);
  const decisions = Array.isArray(claim.decisions)
    ? claim.decisions.map((decision) => serializeDecision(decision))
    : [];

  return {
    id: claim.id,
    schoolId: claim.schoolId,
    claimantId: claim.claimantId,
    fullName: claim.fullName,
    nationalId: claim.nationalId,
    contactEmail: claim.contactEmail ?? null,
    contactPhone: claim.contactPhone ?? null,
    roleAtSchool: claim.roleAtSchool,
    statement: claim.statement ?? null,
    supportingDocuments: Array.isArray(claim.supportingDocuments)
      ? claim.supportingDocuments
      : [],
    status: claim.status,
    reviewedBy: claim.reviewedBy ?? null,
    reviewedAt: claim.reviewedAt ?? null,
    decisionReason: claim.decisionReason ?? null,
    decisions,
    createdAt: claim.createdAt ?? null,
    updatedAt: claim.updatedAt ?? null,
  };
};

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

export const serializeAuditLog = (value: unknown): PlainRecord => {
  const log = toPlain(value);

  return {
    id: log.id,
    actorId: log.actorId ?? null,
    actorRole: log.actorRole ?? null,
    action: log.action,
    entityType: log.entityType,
    entityId: log.entityId ?? null,
    schoolId: log.schoolId ?? null,
    metadata: log.metadata ?? null,
    createdAt: log.createdAt ?? null,
  };
};

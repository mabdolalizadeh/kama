import { Op, type Transaction, type WhereOptions } from 'sequelize';

import AuditLog from '../../database/models/audit-log.model.js';
import type { AuditLogQuery } from '../../validators/audit.validator.js';

export interface AuditActor {
  id?: string | null;
  role?: string | null;
  roles?: string[];
}

export interface RecordAuditInput {
  actor?: AuditActor | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  schoolId?: string | null;
  metadata?: Record<string, unknown> | null;
}

const SENSITIVE_KEY_PATTERN =
  /(pass(word)?|token|secret|hash|salt|national|identity|document|file|attachment|email|phone|mobile|address|contact|note|comment|reason|description|statement|content|fullname|firstname|lastname|reviewnotes|decisionreason|rejectionreason)/i;

const MAX_STRING_LENGTH = 200;
const MAX_ARRAY_LENGTH = 50;
const MAX_DEPTH = 4;

/**
 * Removes sensitive/free-text fields recursively before audit metadata is
 * persisted. Audit entries keep structured workflow facts (ids, statuses,
 * versions, field names) but never credentials, identity documents or contact
 * details (S3-BE-06).
 */
export const sanitizeAuditMetadata = (value: unknown, depth = 0): unknown => {
  if (value === null || value === undefined) {
    return null;
  }

  if (typeof value === 'string') {
    return value.slice(0, MAX_STRING_LENGTH);
  }

  if (typeof value === 'number' || typeof value === 'boolean') {
    return value;
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (depth >= MAX_DEPTH) {
    return null;
  }

  if (Array.isArray(value)) {
    return value.slice(0, MAX_ARRAY_LENGTH).map((item) => sanitizeAuditMetadata(item, depth + 1));
  }

  if (typeof value === 'object') {
    const sanitized: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
      if (SENSITIVE_KEY_PATTERN.test(key)) {
        continue;
      }
      sanitized[key] = sanitizeAuditMetadata(entry, depth + 1);
    }
    return sanitized;
  }

  return null;
};

export class AuditService {
  async record(input: RecordAuditInput, transaction?: Transaction): Promise<AuditLog> {
    const sanitized = input.metadata ? sanitizeAuditMetadata(input.metadata) : null;

    return AuditLog.create(
      {
        actorId: input.actor?.id ?? null,
        actorRole: input.actor?.role ?? input.actor?.roles?.[0] ?? null,
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId ?? null,
        schoolId: input.schoolId ?? null,
        metadata:
          sanitized && typeof sanitized === 'object' && !Array.isArray(sanitized)
            ? (sanitized as Record<string, unknown>)
            : null,
      },
      { transaction },
    );
  }

  async list(query: AuditLogQuery) {
    const where: Record<symbol | string, unknown> = {};

    if (query.action) where.action = query.action;
    if (query.entityType) where.entityType = query.entityType;
    if (query.entityId) where.entityId = query.entityId;
    if (query.actorId) where.actorId = query.actorId;
    if (query.schoolId) where.schoolId = query.schoolId;

    if (query.from || query.to) {
      const range: Record<symbol, Date> = {};
      if (query.from) range[Op.gte] = query.from;
      if (query.to) range[Op.lte] = query.to;
      where.createdAt = range;
    }

    const { page, limit, sortOrder } = query;
    const { rows, count } = await AuditLog.findAndCountAll({
      where: where as WhereOptions,
      order: [
        ['createdAt', sortOrder],
        ['id', sortOrder],
      ],
      limit,
      offset: (page - 1) * limit,
    });

    return {
      items: rows,
      pagination: {
        page,
        limit,
        total: count,
        pages: Math.ceil(count / limit),
      },
    };
  }

  async listEntityHistory(
    entityType: string,
    entityId: string,
    options: { limit?: number; sortOrder?: 'asc' | 'desc' } = {},
  ): Promise<AuditLog[]> {
    return AuditLog.findAll({
      where: { entityType, entityId },
      order: [
        ['createdAt', options.sortOrder ?? 'asc'],
        ['id', options.sortOrder ?? 'asc'],
      ],
      limit: options.limit ?? 100,
    });
  }
}

export default AuditService;

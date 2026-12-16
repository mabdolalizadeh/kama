import { z } from 'zod';

import { paginationQuerySchema, uuidSchema } from './common.validator.js';

export const auditLogQuerySchema = paginationQuerySchema
  .extend({
    action: z.string().trim().min(1).max(120).optional(),
    entityType: z.string().trim().min(1).max(100).optional(),
    entityId: z.string().trim().min(1).max(100).optional(),
    actorId: uuidSchema.optional(),
    schoolId: uuidSchema.optional(),
    from: z.coerce.date().optional(),
    to: z.coerce.date().optional(),
  })
  .superRefine((value, context) => {
    if (value.from && value.to && value.from > value.to) {
      context.addIssue({
        code: 'custom',
        path: ['from'],
        message: 'from must be earlier than or equal to to',
      });
    }
  });

export type AuditLogQuery = z.infer<typeof auditLogQuerySchema>;

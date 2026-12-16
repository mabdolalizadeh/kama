import { z } from 'zod';

import { paginationQuerySchema, uuidSchema } from './common.validator.js';

export const schoolRankingQuerySchema = paginationQuerySchema.pick({
  page: true,
  limit: true,
});

export const schoolRankingParamSchema = z.object({
  schoolId: uuidSchema,
});

export type SchoolRankingQuery = z.infer<typeof schoolRankingQuerySchema>;
export type SchoolRankingParams = z.infer<typeof schoolRankingParamSchema>;

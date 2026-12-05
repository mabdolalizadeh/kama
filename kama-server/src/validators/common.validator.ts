import { z } from 'zod';

/**
 * Reusable validation primitives shared by request schemas.
 *
 * Keeping these in one place means every module validates identifiers,
 * pagination and coordinates the same way (issue S2-BE-03).
 */

export const uuidSchema = z.uuid('A valid UUID is required');

export const idParamSchema = z.object({
  id: uuidSchema,
});

export type IdParams = z.infer<typeof idParamSchema>;

export const paginationQuerySchema = z.object({
  page: z.coerce
    .number()
    .int('Page must be an integer')
    .min(1, 'Page must be at least 1')
    .default(1),
  limit: z.coerce
    .number()
    .int('Limit must be an integer')
    .min(1, 'Limit must be at least 1')
    .max(100, 'Limit cannot exceed 100')
    .default(20),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export type PaginationQuery = z.infer<typeof paginationQuerySchema>;

export const coordinatesSchema = z.object({
  latitude: z.coerce
    .number('Latitude must be a number')
    .min(-90, 'Latitude must be between -90 and 90')
    .max(90, 'Latitude must be between -90 and 90'),
  longitude: z.coerce
    .number('Longitude must be a number')
    .min(-180, 'Longitude must be between -180 and 180')
    .max(180, 'Longitude must be between -180 and 180'),
});

export type Coordinates = z.infer<typeof coordinatesSchema>;

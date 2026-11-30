import { z } from 'zod';

import { coordinatesSchema, idParamSchema, paginationQuerySchema } from './common.validator.js';

/**
 * School request schemas (issue S2-BE-03).
 *
 * Scope: the minimal field set agreed for this ticket — identity, location,
 * type/gender enums, coordinates and the tuition range. More fields will be
 * added here when the school model and its migration land.
 *
 * Unknown fields are stripped by Zod's default object behavior, which matches
 * the convention already used by `envSchema`.
 */

export const schoolTypeSchema = z.enum(['public', 'private', 'semi_private']);

export const schoolGenderSchema = z.enum(['boys', 'girls', 'mixed']);

export const schoolSortFieldSchema = z.enum(['name', 'city', 'createdAt', 'tuitionMin']);

const schoolNameSchema = z
  .string()
  .trim()
  .min(2, 'Name must be at least 2 characters')
  .max(150, 'Name cannot exceed 150 characters');

const citySchema = z
  .string()
  .trim()
  .min(2, 'City must be at least 2 characters')
  .max(100, 'City cannot exceed 100 characters');

const addressSchema = z
  .string()
  .trim()
  .min(5, 'Address must be at least 5 characters')
  .max(500, 'Address cannot exceed 500 characters');

const tuitionSchema = z.coerce
  .number('Tuition must be a number')
  .int('Tuition must be a whole number')
  .nonnegative('Tuition cannot be negative');

interface TuitionRange {
  tuitionMin?: number;
  tuitionMax?: number;
}

const tuitionRangeIssues = (value: TuitionRange): { path: string; message: string }[] => {
  if (
    value.tuitionMin !== undefined &&
    value.tuitionMax !== undefined &&
    value.tuitionMin > value.tuitionMax
  ) {
    return [
      {
        path: 'tuitionMax',
        message: 'tuitionMax must be greater than or equal to tuitionMin',
      },
    ];
  }

  return [];
};

export const createSchoolSchema = z
  .object({
    name: schoolNameSchema,
    city: citySchema,
    address: addressSchema,
    schoolType: schoolTypeSchema,
    gender: schoolGenderSchema,
    coordinates: coordinatesSchema,
    tuitionMin: tuitionSchema.optional(),
    tuitionMax: tuitionSchema.optional(),
  })
  .superRefine((value, context) => {
    for (const issue of tuitionRangeIssues(value)) {
      context.addIssue({ code: 'custom', path: [issue.path], message: issue.message });
    }
  });

export const updateSchoolSchema = z
  .object({
    name: schoolNameSchema.optional(),
    city: citySchema.optional(),
    address: addressSchema.optional(),
    schoolType: schoolTypeSchema.optional(),
    gender: schoolGenderSchema.optional(),
    coordinates: coordinatesSchema.optional(),
    tuitionMin: tuitionSchema.optional(),
    tuitionMax: tuitionSchema.optional(),
  })
  .superRefine((value, context) => {
    for (const issue of tuitionRangeIssues(value)) {
      context.addIssue({ code: 'custom', path: [issue.path], message: issue.message });
    }
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: 'At least one field must be provided',
  });

export const schoolQuerySchema = paginationQuerySchema.extend({
  search: z
    .string()
    .trim()
    .min(1, 'Search cannot be empty')
    .max(100, 'Search is too long')
    .optional(),
  city: citySchema.optional(),
  schoolType: schoolTypeSchema.optional(),
  gender: schoolGenderSchema.optional(),
  sortBy: schoolSortFieldSchema.default('createdAt'),
});

export const schoolIdParamSchema = idParamSchema;

export type CreateSchoolInput = z.infer<typeof createSchoolSchema>;
export type UpdateSchoolInput = z.infer<typeof updateSchoolSchema>;
export type SchoolQuery = z.infer<typeof schoolQuerySchema>;
export type SchoolIdParams = z.infer<typeof schoolIdParamSchema>;

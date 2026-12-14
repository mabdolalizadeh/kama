import { z } from 'zod';

import {
  coordinatesSchema,
  idParamSchema,
  paginationQuerySchema,
  uuidSchema,
} from './common.validator.js';

/**
 * School request schemas (issues S2-BE-03 / S2-BE-04).
 *
 * Fields mirror the school database model: identity (name, unique slug),
 * location (district + coordinates), type/gender enums, tuition range and
 * publication status. Educational levels and facilities are referenced by id
 * and resolved by the service through their join tables.
 *
 * Unknown fields are stripped by Zod's default object behavior, which matches
 * the convention already used by `envSchema`.
 */

export const schoolTypeSchema = z.enum(['public', 'private', 'semi_private']);

export const schoolGenderSchema = z.enum(['boys', 'girls', 'mixed']);

export const schoolStatusSchema = z.enum(['draft', 'published', 'archived']);

export const schoolSortFieldSchema = z.enum(['name', 'city', 'createdAt', 'tuitionMin']);

const schoolNameSchema = z
  .string()
  .trim()
  .min(2, 'Name must be at least 2 characters')
  .max(150, 'Name cannot exceed 150 characters');

const schoolSlugSchema = z
  .string()
  .trim()
  .min(2, 'Slug must be at least 2 characters')
  .max(180, 'Slug cannot exceed 180 characters')
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase words separated by hyphens');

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

const descriptionSchema = z.string().trim().max(5000, 'Description cannot exceed 5000 characters');

const tuitionSchema = z.coerce
  .number('Tuition must be a number')
  .int('Tuition must be a whole number')
  .nonnegative('Tuition cannot be negative');

const uniqueIdListSchema = z
  .array(uuidSchema)
  .max(50, 'At most 50 ids can be provided')
  .refine((ids) => new Set(ids).size === ids.length, 'Duplicate ids are not allowed');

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
    slug: schoolSlugSchema,
    description: descriptionSchema.optional(),
    address: addressSchema,
    schoolType: schoolTypeSchema,
    gender: schoolGenderSchema,
    districtId: uuidSchema,
    coordinates: coordinatesSchema,
    tuitionMin: tuitionSchema.optional(),
    tuitionMax: tuitionSchema.optional(),
    status: schoolStatusSchema.optional(),
    levelIds: uniqueIdListSchema.optional(),
    facilityIds: uniqueIdListSchema.optional(),
  })
  .superRefine((value, context) => {
    for (const issue of tuitionRangeIssues(value)) {
      context.addIssue({ code: 'custom', path: [issue.path], message: issue.message });
    }
  });

export const updateSchoolSchema = z
  .object({
    name: schoolNameSchema.optional(),
    slug: schoolSlugSchema.optional(),
    description: descriptionSchema.optional(),
    address: addressSchema.optional(),
    schoolType: schoolTypeSchema.optional(),
    gender: schoolGenderSchema.optional(),
    districtId: uuidSchema.optional(),
    coordinates: coordinatesSchema.optional(),
    tuitionMin: tuitionSchema.optional(),
    tuitionMax: tuitionSchema.optional(),
    status: schoolStatusSchema.optional(),
    levelIds: uniqueIdListSchema.optional(),
    facilityIds: uniqueIdListSchema.optional(),
  })
  .superRefine((value, context) => {
    for (const issue of tuitionRangeIssues(value)) {
      context.addIssue({ code: 'custom', path: [issue.path], message: issue.message });
    }
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: 'At least one field must be provided',
  });

export const schoolQuerySchema = paginationQuerySchema
  .extend({
    search: z
      .string()
      .trim()
      .min(1, 'Search cannot be empty')
      .max(100, 'Search is too long')
      .optional(),
    city: citySchema.optional(),
    districtId: uuidSchema.optional(),
    schoolType: schoolTypeSchema.optional(),
    gender: schoolGenderSchema.optional(),
    levelId: uuidSchema.optional(),
    facilityId: uuidSchema.optional(),
    tuitionMin: tuitionSchema.optional(),
    tuitionMax: tuitionSchema.optional(),
    sortBy: schoolSortFieldSchema.default('createdAt'),
  })
  .superRefine((value, context) => {
    for (const issue of tuitionRangeIssues(value)) {
      context.addIssue({ code: 'custom', path: [issue.path], message: issue.message });
    }
  });

export const schoolIdParamSchema = idParamSchema;

export const schoolSlugParamSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2, 'Slug must be at least 2 characters')
    .max(180, 'Slug cannot exceed 180 characters')
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase words separated by hyphens'),
});

export const schoolStatusUpdateSchema = z.object({
  status: schoolStatusSchema,
});

export const facilityAssignmentSchema = z.object({
  facilityIds: uniqueIdListSchema,
});

const allowedImageTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'] as const;

export const mediaUploadSchema = z.object({
  filename: z.string().trim().min(1, 'Filename is required').max(255),
  mimeType: z.enum(allowedImageTypes),
  // Base64-encoded file bytes. The controller validates the decoded size so
  // malformed payloads fail before anything touches the filesystem.
  data: z.string().min(1, 'File data is required'),
  altText: z.string().trim().max(255).optional(),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

export const mediaParamSchema = z.object({
  id: uuidSchema,
  mediaId: uuidSchema,
});

export type CreateSchoolInput = z.infer<typeof createSchoolSchema>;
export type UpdateSchoolInput = z.infer<typeof updateSchoolSchema>;
export type SchoolQuery = z.infer<typeof schoolQuerySchema>;
export type SchoolIdParams = z.infer<typeof schoolIdParamSchema>;
export type SchoolSlugParams = z.infer<typeof schoolSlugParamSchema>;
export type SchoolStatusUpdateInput = z.infer<typeof schoolStatusUpdateSchema>;
export type FacilityAssignmentInput = z.infer<typeof facilityAssignmentSchema>;
export type MediaUploadInput = z.infer<typeof mediaUploadSchema>;

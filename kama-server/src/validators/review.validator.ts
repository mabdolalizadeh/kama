import { z } from 'zod';

import { paginationQuerySchema, uuidSchema } from './common.validator.js';

const ratingSchema = z.coerce
  .number('Rating must be a number')
  .int('Rating must be an integer')
  .min(1, 'Rating must be between 1 and 5')
  .max(5, 'Rating must be between 1 and 5');

export const createSchoolReviewSchema = z.object({
  rating: ratingSchema,
  title: z.string().trim().max(150, 'Title cannot exceed 150 characters').optional(),
  content: z
    .string()
    .trim()
    .min(3, 'Review must be at least 3 characters')
    .max(3000, 'Review cannot exceed 3000 characters'),
});

export const updateSchoolReviewSchema = z
  .object({
    rating: ratingSchema.optional(),
    title: z.string().trim().max(150, 'Title cannot exceed 150 characters').nullable().optional(),
    content: z
      .string()
      .trim()
      .min(3, 'Review must be at least 3 characters')
      .max(3000, 'Review cannot exceed 3000 characters')
      .optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: 'At least one field must be provided',
  });

export const moderateSchoolReviewSchema = z
  .object({
    status: z.enum(['approved', 'rejected']),
    rejectionReason: z
      .string()
      .trim()
      .min(2, 'Rejection reason is required when rejecting a review')
      .max(2000, 'Rejection reason cannot exceed 2000 characters')
      .optional(),
  })
  .superRefine((value, context) => {
    if (value.status === 'rejected' && !value.rejectionReason) {
      context.addIssue({
        code: 'custom',
        path: ['rejectionReason'],
        message: 'Rejection reason is required when rejecting a review',
      });
    }
  });

export const publicSchoolReviewQuerySchema = paginationQuerySchema.extend({
  sortBy: z.enum(['createdAt', 'rating']).default('createdAt'),
});

export const adminSchoolReviewQuerySchema = paginationQuerySchema.extend({
  status: z.enum(['pending', 'approved', 'rejected']).optional(),
  schoolId: uuidSchema.optional(),
});

export const reviewSchoolParamSchema = z.object({
  schoolId: uuidSchema,
});

export const reviewIdParamSchema = z.object({
  id: uuidSchema,
});

export type CreateSchoolReviewInput = z.infer<typeof createSchoolReviewSchema>;
export type UpdateSchoolReviewInput = z.infer<typeof updateSchoolReviewSchema>;
export type ModerateSchoolReviewInput = z.infer<typeof moderateSchoolReviewSchema>;
export type PublicSchoolReviewQuery = z.infer<typeof publicSchoolReviewQuerySchema>;
export type AdminSchoolReviewQuery = z.infer<typeof adminSchoolReviewQuerySchema>;
export type ReviewSchoolParams = z.infer<typeof reviewSchoolParamSchema>;
export type ReviewIdParams = z.infer<typeof reviewIdParamSchema>;

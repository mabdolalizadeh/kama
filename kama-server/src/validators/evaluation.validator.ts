import { z } from 'zod';

import { paginationQuerySchema, uuidSchema } from './common.validator.js';

const codeSchema = z
  .string()
  .trim()
  .min(2, 'Code must be at least 2 characters')
  .max(100, 'Code cannot exceed 100 characters')
  .regex(/^[a-z0-9]+(?:[-_.][a-z0-9]+)*$/, 'Code must be lowercase words separated by -, _ or .');

const weightSchema = z.coerce
  .number('Weight must be a number')
  .min(0.01, 'Weight must be greater than 0')
  .max(100, 'Weight cannot exceed 100');

const criterionDataTypeSchema = z.enum(['numeric', 'boolean']);
const evaluationStatusSchema = z.enum(['draft', 'submitted', 'approved', 'rejected']);

const scoreNumberSchema = z
  .number('Score must be a number')
  .refine(Number.isFinite, 'Score must be a finite number');

export const createEvaluationCategorySchema = z.object({
  code: z
    .string()
    .trim()
    .min(2, 'Code must be at least 2 characters')
    .max(80, 'Code cannot exceed 80 characters')
    .regex(/^[a-z0-9]+(?:[-_][a-z0-9]+)*$/, 'Code must be lowercase words separated by - or _'),
  name: z.string().trim().min(2).max(150),
  description: z.string().trim().max(2000).optional(),
  weight: weightSchema,
  isActive: z.boolean().optional(),
});

export const updateEvaluationCategorySchema = z
  .object({
    name: z.string().trim().min(2).max(150).optional(),
    description: z.string().trim().max(2000).nullable().optional(),
    weight: weightSchema.optional(),
    isActive: z.boolean().optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: 'At least one field must be provided',
  });

const criterionFieldsSchema = {
  categoryId: uuidSchema,
  name: z.string().trim().min(2).max(200),
  description: z.string().trim().max(2000).nullable().optional(),
  dataType: criterionDataTypeSchema,
  minScore: scoreNumberSchema,
  maxScore: scoreNumberSchema,
  weight: weightSchema,
  isActive: z.boolean().optional(),
};

const validateCriterionRange = (
  value: { dataType?: 'numeric' | 'boolean'; minScore?: number; maxScore?: number },
  context: z.RefinementCtx,
): void => {
  if (value.minScore === undefined || value.maxScore === undefined) {
    return;
  }

  if (value.minScore >= value.maxScore) {
    context.addIssue({
      code: 'custom',
      path: ['maxScore'],
      message: 'maxScore must be greater than minScore',
    });
  }

  if (value.dataType === 'boolean' && (value.minScore !== 0 || value.maxScore !== 1)) {
    context.addIssue({
      code: 'custom',
      path: ['maxScore'],
      message: 'Boolean criteria must have a score range of 0 to 1',
    });
  }
};

export const createEvaluationCriterionSchema = z
  .object({
    ...criterionFieldsSchema,
    code: codeSchema,
  })
  .superRefine((value, context) => validateCriterionRange(value, context));

export const updateEvaluationCriterionSchema = z
  .object({
    categoryId: uuidSchema.optional(),
    name: z.string().trim().min(2).max(200).optional(),
    description: z.string().trim().max(2000).nullable().optional(),
    dataType: criterionDataTypeSchema.optional(),
    minScore: scoreNumberSchema.optional(),
    maxScore: scoreNumberSchema.optional(),
    weight: weightSchema.optional(),
    isActive: z.boolean().optional(),
  })
  .superRefine((value, context) => {
    validateCriterionRange(value, context);
    if (Object.keys(value).length === 0) {
      context.addIssue({
        code: 'custom',
        path: ['root'],
        message: 'At least one field must be provided',
      });
    }
  });

export const evaluationCriteriaQuerySchema = z.object({
  categoryId: uuidSchema.optional(),
});

export const evaluationCriterionIdParamSchema = z.object({
  id: uuidSchema,
});

export const evaluationCategoryIdParamSchema = z.object({
  id: uuidSchema,
});

const evaluationScoreInputSchema = z.object({
  criterionId: uuidSchema,
  score: scoreNumberSchema,
  comment: z.string().trim().max(1000).nullable().optional(),
});

const uniqueScoreRefinement = (
  value: { scores?: { criterionId: string }[] },
  context: z.RefinementCtx,
): void => {
  if (!value.scores) {
    return;
  }
  const ids = value.scores.map((score) => score.criterionId);
  if (new Set(ids).size !== ids.length) {
    context.addIssue({
      code: 'custom',
      path: ['scores'],
      message: 'Duplicate criterion scores are not allowed',
    });
  }
};

export const createSchoolEvaluationSchema = z
  .object({
    notes: z.string().trim().max(5000).optional(),
    scores: z.array(evaluationScoreInputSchema).max(200).optional(),
  })
  .superRefine(uniqueScoreRefinement);

export const updateSchoolEvaluationSchema = z
  .object({
    notes: z.string().trim().max(5000).nullable().optional(),
    scores: z.array(evaluationScoreInputSchema).max(200).optional(),
  })
  .superRefine((value, context) => {
    uniqueScoreRefinement(value, context);
    if (value.notes === undefined && value.scores === undefined) {
      context.addIssue({
        code: 'custom',
        path: ['root'],
        message: 'At least one field must be provided',
      });
    }
  });

export const reviewSchoolEvaluationSchema = z.object({
  status: z.enum(['approved', 'rejected']),
  reviewNotes: z.string().trim().max(5000).optional(),
});

export const schoolEvaluationParamSchema = z.object({
  schoolId: uuidSchema,
});

export const evaluationIdParamSchema = z.object({
  id: uuidSchema,
});

export const schoolEvaluationQuerySchema = paginationQuerySchema.extend({
  status: evaluationStatusSchema.optional(),
});

export type CreateEvaluationCategoryInput = z.infer<typeof createEvaluationCategorySchema>;
export type UpdateEvaluationCategoryInput = z.infer<typeof updateEvaluationCategorySchema>;
export type CreateEvaluationCriterionInput = z.infer<typeof createEvaluationCriterionSchema>;
export type UpdateEvaluationCriterionInput = z.infer<typeof updateEvaluationCriterionSchema>;
export type EvaluationCriteriaQuery = z.infer<typeof evaluationCriteriaQuerySchema>;
export type CreateSchoolEvaluationInput = z.infer<typeof createSchoolEvaluationSchema>;
export type UpdateSchoolEvaluationInput = z.infer<typeof updateSchoolEvaluationSchema>;
export type ReviewSchoolEvaluationInput = z.infer<typeof reviewSchoolEvaluationSchema>;
export type SchoolEvaluationQuery = z.infer<typeof schoolEvaluationQuerySchema>;
export type SchoolEvaluationParams = z.infer<typeof schoolEvaluationParamSchema>;
export type EvaluationIdParams = z.infer<typeof evaluationIdParamSchema>;

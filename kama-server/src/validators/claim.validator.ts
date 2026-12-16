import { z } from 'zod';

import { paginationQuerySchema, uuidSchema } from './common.validator.js';

const supportingDocumentSchema = z.object({
  type: z.enum(['ownership_deed', 'license', 'id_card', 'authorization_letter', 'other']),
  reference: z.string().trim().min(1, 'Document reference is required').max(500),
  description: z.string().trim().max(300).optional(),
});

export const createSchoolClaimSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Full name must be at least 2 characters')
    .max(150, 'Full name cannot exceed 150 characters'),
  nationalId: z
    .string()
    .trim()
    .min(5, 'National ID must be at least 5 characters')
    .max(50, 'National ID cannot exceed 50 characters'),
  contactEmail: z.string().trim().email('Enter a valid email address').max(255).optional(),
  contactPhone: z
    .string()
    .trim()
    .min(5, 'Phone must be at least 5 characters')
    .max(30, 'Phone cannot exceed 30 characters')
    .optional(),
  roleAtSchool: z
    .string()
    .trim()
    .min(2, 'Role at school must be at least 2 characters')
    .max(120, 'Role at school cannot exceed 120 characters'),
  statement: z.string().trim().max(3000, 'Statement cannot exceed 3000 characters').optional(),
  supportingDocuments: z
    .array(supportingDocumentSchema)
    .min(1, 'At least one supporting document is required')
    .max(10, 'At most 10 supporting documents are allowed'),
});

export const claimSchoolParamSchema = z.object({
  schoolId: uuidSchema,
});

export const claimIdParamSchema = z.object({
  id: uuidSchema,
});

export const adminSchoolClaimQuerySchema = paginationQuerySchema.extend({
  status: z.enum(['pending', 'approved', 'rejected']).optional(),
  schoolId: uuidSchema.optional(),
  claimantId: uuidSchema.optional(),
});

export const claimDecisionSchema = z.object({
  status: z.enum(['approved', 'rejected']),
  reason: z.string().trim().max(2000, 'Reason cannot exceed 2000 characters').optional(),
});

export type CreateSchoolClaimInput = z.infer<typeof createSchoolClaimSchema>;
export type SchoolClaimParams = z.infer<typeof claimSchoolParamSchema>;
export type SchoolClaimIdParams = z.infer<typeof claimIdParamSchema>;
export type AdminSchoolClaimQuery = z.infer<typeof adminSchoolClaimQuerySchema>;
export type ClaimDecisionInput = z.infer<typeof claimDecisionSchema>;

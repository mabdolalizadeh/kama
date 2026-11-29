import { z } from 'zod';

const phoneSchema = z
  .string()
  .trim()
  .regex(/^09\d{9}$/, 'Enter a valid mobile number');
const emailSchema = z.string().trim().email('Enter a valid email address').toLowerCase();
const identifierSchema = z
  .string()
  .trim()
  .min(1, 'Identifier is required')
  .refine((value) => emailSchema.safeParse(value).success || phoneSchema.safeParse(value).success, {
    message: 'Enter a valid email address or mobile number',
  });

const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password must be 128 characters or fewer')
  .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9])\S+$/, {
    message: 'Password must include lowercase, uppercase, numeric, and special characters',
  });

export const registerSchema = z
  .object({
    name: z.string().trim().min(2).max(120),
    email: emailSchema.optional(),
    phone: phoneSchema.optional(),
    password: passwordSchema,
  })
  .strict()
  .refine((value) => Boolean(value.email || value.phone), {
    path: ['email'],
    message: 'Provide an email address or mobile number',
  });

export const loginSchema = z
  .object({
    identifier: identifierSchema,
    password: z.string().min(1, 'Password is required'),
  })
  .strict();

export const refreshSchema = z
  .object({
    refreshToken: z.string().trim().min(1, 'Refresh token cookie is required'),
  })
  .strict();

export const forgotPasswordSchema = z.object({ identifier: identifierSchema }).strict();

export const resetPasswordSchema = z
  .object({
    token: z.string().trim().min(32, 'Reset token is invalid').max(256),
    newPassword: passwordSchema,
  })
  .strict();

export const updateProfileSchema = z
  .object({
    firstName: z.string().trim().min(2).max(80).nullable().optional(),
    lastName: z.string().trim().min(2).max(80).nullable().optional(),
    email: emailSchema.nullable().optional(),
    phone: phoneSchema.nullable().optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: 'Provide at least one profile field to update',
  });

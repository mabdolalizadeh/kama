import type { Request, RequestHandler } from 'express';
import { ZodError, type ZodType } from 'zod';

/**
 * Request validation middleware (issue S2-BE-03).
 *
 * Parses the selected request parts with Zod before a controller runs, so an
 * invalid request never reaches database code. On failure it responds with the
 * same `{ ok: false, error }` envelope used by `@mabdolalizadeh/responser`.
 */

export interface ValidationTargets {
  body?: ZodType;
  params?: ZodType;
  query?: ZodType;
}

export interface ValidationErrorDetail {
  field: string;
  message: string;
}

export interface ValidationErrorBody {
  ok: false;
  error: string;
  errors: ValidationErrorDetail[];
}

const TARGETS = ['body', 'params', 'query'] as const;

type ValidationTarget = (typeof TARGETS)[number];

export const formatZodError = (error: ZodError): ValidationErrorDetail[] =>
  error.issues.map((issue) => ({
    field: issue.path.length > 0 ? issue.path.map(String).join('.') : 'root',
    message: issue.message,
  }));

const setQuery = (request: Request, query: unknown): void => {
  // Express 5 exposes req.query through a getter, so a plain assignment throws.
  // Defining an own property keeps the parsed value available to controllers.
  Object.defineProperty(request, 'query', {
    value: query,
    writable: true,
    configurable: true,
    enumerable: true,
  });
};

export const validateRequest = (schemas: ValidationTargets): RequestHandler => {
  return (request, response, next) => {
    const errors: ValidationErrorDetail[] = [];
    const validated: Partial<Record<ValidationTarget, unknown>> = {};

    for (const target of TARGETS) {
      const schema = schemas[target];

      if (!schema) {
        continue;
      }

      const result = schema.safeParse(request[target]);

      if (result.success) {
        validated[target] = result.data;
      } else {
        errors.push(...formatZodError(result.error));
      }
    }

    if (errors.length > 0) {
      const body: ValidationErrorBody = {
        ok: false,
        error: 'Validation failed',
        errors,
      };

      response.status(400).json(body);
      return;
    }

    if (Object.prototype.hasOwnProperty.call(validated, 'body')) {
      request.body = validated.body;
    }

    if (Object.prototype.hasOwnProperty.call(validated, 'params')) {
      request.params = validated.params as Request['params'];
    }

    if (Object.prototype.hasOwnProperty.call(validated, 'query')) {
      setQuery(request, validated.query);
    }

    next();
  };
};

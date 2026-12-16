import { Router } from 'express';

import { authenticate, requireRole } from '../../middlewares/auth.middleware.js';
import { validateRequest } from '../../middlewares/validate.middleware.js';
import {
  createSchoolEvaluationSchema,
  evaluationIdParamSchema,
  reviewSchoolEvaluationSchema,
  schoolEvaluationParamSchema,
  schoolEvaluationQuerySchema,
  updateSchoolEvaluationSchema,
} from '../../validators/evaluation.validator.js';
import { EvaluationController } from './evaluation.controller.js';

const controller = new EvaluationController();

export const schoolEvaluationRouter = Router();
schoolEvaluationRouter.post(
  '/:schoolId/evaluations',
  authenticate,
  requireRole('admin', 'evaluator'),
  validateRequest({ params: schoolEvaluationParamSchema, body: createSchoolEvaluationSchema }),
  controller.create,
);
schoolEvaluationRouter.get(
  '/:schoolId/evaluations',
  authenticate,
  requireRole('admin', 'evaluator'),
  validateRequest({ params: schoolEvaluationParamSchema, query: schoolEvaluationQuerySchema }),
  controller.listBySchool,
);

export const evaluationRouter = Router();
evaluationRouter.use(authenticate, requireRole('admin', 'evaluator'));
evaluationRouter.get(
  '/:id/history',
  validateRequest({ params: evaluationIdParamSchema }),
  controller.history,
);
evaluationRouter.get(
  '/:id',
  validateRequest({ params: evaluationIdParamSchema }),
  controller.retrieve,
);
evaluationRouter.patch(
  '/:id',
  validateRequest({ params: evaluationIdParamSchema, body: updateSchoolEvaluationSchema }),
  controller.update,
);
evaluationRouter.post(
  '/:id/submit',
  validateRequest({ params: evaluationIdParamSchema }),
  controller.submit,
);

export const adminEvaluationRouter = Router();
adminEvaluationRouter.use(authenticate, requireRole('admin'));
adminEvaluationRouter.patch(
  '/:id/review',
  validateRequest({ params: evaluationIdParamSchema, body: reviewSchoolEvaluationSchema }),
  controller.review,
);

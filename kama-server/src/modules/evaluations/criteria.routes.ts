import { Router } from 'express';

import { authenticate, requireRole } from '../../middlewares/auth.middleware.js';
import { validateRequest } from '../../middlewares/validate.middleware.js';
import {
  createEvaluationCategorySchema,
  createEvaluationCriterionSchema,
  evaluationCategoryIdParamSchema,
  evaluationCriteriaQuerySchema,
  evaluationCriterionIdParamSchema,
  updateEvaluationCategorySchema,
  updateEvaluationCriterionSchema,
} from '../../validators/evaluation.validator.js';
import { CriteriaController } from './criteria.controller.js';

const controller = new CriteriaController();

export const publicCriteriaRouter = Router();
publicCriteriaRouter.get(
  '/',
  validateRequest({ query: evaluationCriteriaQuerySchema }),
  controller.publicList,
);

export const adminCriteriaRouter = Router();
adminCriteriaRouter.use(authenticate, requireRole('admin'));
adminCriteriaRouter.get('/', controller.adminList);
adminCriteriaRouter.post(
  '/',
  validateRequest({ body: createEvaluationCriterionSchema }),
  controller.create,
);
adminCriteriaRouter.patch(
  '/:id',
  validateRequest({ params: evaluationCriterionIdParamSchema, body: updateEvaluationCriterionSchema }),
  controller.update,
);
adminCriteriaRouter.delete(
  '/:id',
  validateRequest({ params: evaluationCriterionIdParamSchema }),
  controller.remove,
);

export const publicCategoryRouter = Router();
publicCategoryRouter.get('/', controller.publicCategories);

export const adminCategoryRouter = Router();
adminCategoryRouter.use(authenticate, requireRole('admin'));
adminCategoryRouter.get('/', controller.adminCategories);
adminCategoryRouter.post(
  '/',
  validateRequest({ body: createEvaluationCategorySchema }),
  controller.createCategory,
);
adminCategoryRouter.patch(
  '/:id',
  validateRequest({ params: evaluationCategoryIdParamSchema, body: updateEvaluationCategorySchema }),
  controller.updateCategory,
);

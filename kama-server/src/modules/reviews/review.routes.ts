import { Router } from 'express';

import { authenticate, requireRole } from '../../middlewares/auth.middleware.js';
import { validateRequest } from '../../middlewares/validate.middleware.js';
import {
  adminSchoolReviewQuerySchema,
  createSchoolReviewSchema,
  moderateSchoolReviewSchema,
  publicSchoolReviewQuerySchema,
  reviewIdParamSchema,
  reviewSchoolParamSchema,
  updateSchoolReviewSchema,
} from '../../validators/review.validator.js';
import { ReviewController } from './review.controller.js';

const controller = new ReviewController();

export const reviewSchoolRouter = Router();
reviewSchoolRouter.get(
  '/:schoolId/reviews',
  validateRequest({ params: reviewSchoolParamSchema, query: publicSchoolReviewQuerySchema }),
  controller.publicList,
);
reviewSchoolRouter.post(
  '/:schoolId/reviews',
  authenticate,
  validateRequest({ params: reviewSchoolParamSchema, body: createSchoolReviewSchema }),
  controller.create,
);

export const reviewRouter = Router();
reviewRouter.use(authenticate);
reviewRouter.patch(
  '/:id',
  validateRequest({ params: reviewIdParamSchema, body: updateSchoolReviewSchema }),
  controller.update,
);
reviewRouter.delete(
  '/:id',
  validateRequest({ params: reviewIdParamSchema }),
  controller.remove,
);

export const adminReviewRouter = Router();
adminReviewRouter.use(authenticate, requireRole('admin'));
adminReviewRouter.get(
  '/',
  validateRequest({ query: adminSchoolReviewQuerySchema }),
  controller.adminList,
);
adminReviewRouter.patch(
  '/:id/moderate',
  validateRequest({ params: reviewIdParamSchema, body: moderateSchoolReviewSchema }),
  controller.moderate,
);

import { Router } from 'express';

import { authenticate, requireRole } from '../../middlewares/auth.middleware.js';
import { validateRequest } from '../../middlewares/validate.middleware.js';
import {
  adminSchoolClaimQuerySchema,
  claimDecisionSchema,
  claimIdParamSchema,
  claimSchoolParamSchema,
  createSchoolClaimSchema,
} from '../../validators/claim.validator.js';
import { ClaimController } from './claim.controller.js';

const controller = new ClaimController();

export const claimSchoolRouter = Router();
claimSchoolRouter.post(
  '/:schoolId/claims',
  authenticate,
  validateRequest({ params: claimSchoolParamSchema, body: createSchoolClaimSchema }),
  controller.submit,
);
claimSchoolRouter.get(
  '/:schoolId/claims/me',
  authenticate,
  validateRequest({ params: claimSchoolParamSchema }),
  controller.me,
);

export const adminClaimRouter = Router();
adminClaimRouter.use(authenticate, requireRole('admin'));
adminClaimRouter.get(
  '/',
  validateRequest({ query: adminSchoolClaimQuerySchema }),
  controller.adminList,
);
adminClaimRouter.patch(
  '/:id',
  validateRequest({ params: claimIdParamSchema, body: claimDecisionSchema }),
  controller.decide,
);

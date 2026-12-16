import { Router } from 'express';

import { adminAuditRouter } from '../modules/audit/audit.routes.js';
import { adminClaimRouter, claimSchoolRouter } from '../modules/claims/claim.routes.js';
import {
  adminCategoryRouter,
  adminCriteriaRouter,
  publicCategoryRouter,
  publicCriteriaRouter,
} from '../modules/evaluations/criteria.routes.js';
import {
  adminEvaluationRouter,
  evaluationRouter,
  schoolEvaluationRouter,
} from '../modules/evaluations/evaluation.routes.js';
import {
  rankingRouter,
  rankingSchoolRouter,
} from '../modules/rankings/ranking.routes.js';
import {
  adminReviewRouter,
  reviewRouter,
  reviewSchoolRouter,
} from '../modules/reviews/review.routes.js';
import {
  facilityRouter,
  publicSchoolRouter,
  schoolRouter,
} from '../modules/schools/school.routes.js';

export const apiRouter = Router();

apiRouter.use('/v1/schools', publicSchoolRouter);
apiRouter.use('/v1/schools', claimSchoolRouter);
apiRouter.use('/v1/schools', schoolEvaluationRouter);
apiRouter.use('/v1/schools', reviewSchoolRouter);
apiRouter.use('/v1/schools', rankingSchoolRouter);
apiRouter.use('/v1/facilities', facilityRouter);

apiRouter.use('/v1/evaluation-criteria', publicCriteriaRouter);
apiRouter.use('/v1/evaluation-categories', publicCategoryRouter);
apiRouter.use('/v1/evaluations', evaluationRouter);
apiRouter.use('/v1/reviews', reviewRouter);
apiRouter.use('/v1/rankings', rankingRouter);

apiRouter.use('/v1/admin/schools', schoolRouter);
apiRouter.use('/v1/admin/school-claims', adminClaimRouter);
apiRouter.use('/v1/admin/evaluation-criteria', adminCriteriaRouter);
apiRouter.use('/v1/admin/evaluation-categories', adminCategoryRouter);
apiRouter.use('/v1/admin/evaluations', adminEvaluationRouter);
apiRouter.use('/v1/admin/reviews', adminReviewRouter);
apiRouter.use('/v1/admin/audit-logs', adminAuditRouter);

export default apiRouter;

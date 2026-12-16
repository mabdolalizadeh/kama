import { Router } from 'express';

import { validateRequest } from '../../middlewares/validate.middleware.js';
import {
  schoolRankingParamSchema,
  schoolRankingQuerySchema,
} from '../../validators/ranking.validator.js';
import { SchoolRankingController } from './ranking.controller.js';

const controller = new SchoolRankingController();

export const rankingRouter = Router();
rankingRouter.get(
  '/schools',
  validateRequest({ query: schoolRankingQuerySchema }),
  controller.list,
);

export const rankingSchoolRouter = Router();
rankingSchoolRouter.get(
  '/:schoolId/ranking',
  validateRequest({ params: schoolRankingParamSchema }),
  controller.school,
);

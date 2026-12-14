import { Router } from 'express';

import {
  facilityRouter,
  publicSchoolRouter,
  schoolRouter,
} from '../modules/schools/school.routes.js';

export const apiRouter = Router();

apiRouter.use('/v1/schools', publicSchoolRouter);
apiRouter.use('/v1/facilities', facilityRouter);
apiRouter.use('/v1/admin/schools', schoolRouter);

export default apiRouter;

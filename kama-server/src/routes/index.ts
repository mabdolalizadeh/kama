import { Router } from 'express';

import { schoolRouter } from '../modules/schools/school.routes.js';

export const apiRouter = Router();

apiRouter.use('/v1/admin/schools', schoolRouter);

export default apiRouter;

import { Router } from 'express';

import { authenticate, authorize, requireRole } from '../../middlewares/auth.middleware.js';
import { validateRequest } from '../../middlewares/validate.middleware.js';
import {
  createSchoolSchema,
  schoolIdParamSchema,
  schoolQuerySchema,
  schoolStatusTransitionSchema,
  updateSchoolSchema,
} from '../../validators/school.validator.js';
import { SchoolController } from './school.controller.js';

export const schoolRouter = Router();

const controller = new SchoolController();

schoolRouter.use(authenticate, requireRole('admin'));

schoolRouter.get('/', validateRequest({ query: schoolQuerySchema }), controller.list);

schoolRouter.post('/', validateRequest({ body: createSchoolSchema }), controller.create);

schoolRouter.get('/:id', validateRequest({ params: schoolIdParamSchema }), controller.retrieve);

schoolRouter.patch(
  '/:id',
  validateRequest({ params: schoolIdParamSchema, body: updateSchoolSchema }),
  controller.update,
);

schoolRouter.patch(
  '/:id/status',
  authorize('schools.publish'),
  validateRequest({ params: schoolIdParamSchema, body: schoolStatusTransitionSchema }),
  controller.transitionStatus,
);

schoolRouter.delete('/:id', validateRequest({ params: schoolIdParamSchema }), controller.remove);

export default schoolRouter;

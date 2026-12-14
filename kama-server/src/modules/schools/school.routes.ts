import { Router } from 'express';

import { authenticate, authorize, requireRole } from '../../middlewares/auth.middleware.js';
import { validateRequest } from '../../middlewares/validate.middleware.js';
import {
  createSchoolSchema,
  facilityAssignmentSchema,
  mediaParamSchema,
  mediaUploadSchema,
  schoolIdParamSchema,
  schoolQuerySchema,
  schoolSlugParamSchema,
  schoolStatusUpdateSchema,
  updateSchoolSchema,
} from '../../validators/school.validator.js';
import { SchoolController } from './school.controller.js';

export const schoolRouter = Router();
export const publicSchoolRouter = Router();
export const facilityRouter = Router();

const controller = new SchoolController();

// Public routes (S2-BE-06 / S2-BE-08) — no authentication.
publicSchoolRouter.get(
  '/',
  validateRequest({ query: schoolQuerySchema }),
  controller.publicList,
);
publicSchoolRouter.get(
  '/:slug',
  validateRequest({ params: schoolSlugParamSchema }),
  controller.publicRetrieve,
);

// Public facility reference data (S2-BE-09).
facilityRouter.get('/', controller.listFacilities);

// Admin routes — all require an authenticated administrator.
schoolRouter.use(authenticate, requireRole('admin'));

schoolRouter.get('/', validateRequest({ query: schoolQuerySchema }), controller.list);

schoolRouter.post('/', validateRequest({ body: createSchoolSchema }), controller.create);

schoolRouter.put(
  '/:id/facilities',
  validateRequest({ params: schoolIdParamSchema, body: facilityAssignmentSchema }),
  controller.assignFacilities,
);

schoolRouter.patch(
  '/:id/status',
  authorize('schools.publish'),
  validateRequest({ params: schoolIdParamSchema, body: schoolStatusUpdateSchema }),
  controller.updateStatus,
);

schoolRouter.get(
  '/:id/media',
  validateRequest({ params: schoolIdParamSchema }),
  controller.listMedia,
);

schoolRouter.post(
  '/:id/media',
  validateRequest({ params: schoolIdParamSchema, body: mediaUploadSchema }),
  controller.uploadMedia,
);

schoolRouter.delete(
  '/:id/media/:mediaId',
  validateRequest({ params: mediaParamSchema }),
  controller.removeMedia,
);

schoolRouter.get('/:id', validateRequest({ params: schoolIdParamSchema }), controller.retrieve);

schoolRouter.patch(
  '/:id',
  validateRequest({ params: schoolIdParamSchema, body: updateSchoolSchema }),
  controller.update,
);

schoolRouter.delete('/:id', validateRequest({ params: schoolIdParamSchema }), controller.remove);

export default schoolRouter;

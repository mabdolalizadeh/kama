import { Router } from 'express';

import { authenticate, requireRole } from '../../middlewares/auth.middleware.js';
import { validateRequest } from '../../middlewares/validate.middleware.js';
import { auditLogQuerySchema } from '../../validators/audit.validator.js';
import { AuditController } from './audit.controller.js';

const controller = new AuditController();

export const adminAuditRouter = Router();
adminAuditRouter.use(authenticate, requireRole('admin'));
adminAuditRouter.get(
  '/',
  validateRequest({ query: auditLogQuerySchema }),
  controller.list,
);

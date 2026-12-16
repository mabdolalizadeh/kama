import { Responser } from '@mabdolalizadeh/responser';
import type { Request, Response } from 'express';

import type { AuditLogQuery } from '../../validators/audit.validator.js';
import { serializeAuditLog } from './audit.serializer.js';
import { AuditService } from './audit.service.js';

export class AuditController {
  constructor(private readonly service: AuditService = new AuditService()) {}

  list = async (request: Request, response: Response): Promise<void> => {
    const result = await this.service.list(request.query as unknown as AuditLogQuery);
    new Responser(response).send200({
      body: {
        items: result.items.map((log) => serializeAuditLog(log)),
        pagination: result.pagination,
      },
    });
  };
}

export default AuditController;

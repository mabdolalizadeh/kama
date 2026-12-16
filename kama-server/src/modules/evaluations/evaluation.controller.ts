import { Responser } from '@mabdolalizadeh/responser';
import type { Request, Response } from 'express';

import type {
  CreateSchoolEvaluationInput,
  ReviewSchoolEvaluationInput,
  SchoolEvaluationQuery,
  UpdateSchoolEvaluationInput,
} from '../../validators/evaluation.validator.js';
import { AuditService } from '../audit/audit.service.js';
import { serializeAuditLog } from '../audit/audit.serializer.js';
import { serializeSchoolEvaluation } from './evaluation.serializer.js';
import { EvaluationService } from './evaluation.service.js';

export class EvaluationController {
  constructor(
    private readonly service: EvaluationService = new EvaluationService(),
    private readonly audit = new AuditService(),
  ) {}

  create = async (request: Request, response: Response): Promise<void> => {
    const evaluation = await this.service.create(
      request.params.schoolId as string,
      request.user!,
      request.body as CreateSchoolEvaluationInput,
    );
    new Responser(response).send201({ body: serializeSchoolEvaluation(evaluation) });
  };

  listBySchool = async (request: Request, response: Response): Promise<void> => {
    const result = await this.service.listBySchool(
      request.params.schoolId as string,
      request.user!,
      request.query as unknown as SchoolEvaluationQuery,
    );
    new Responser(response).send200({
      body: {
        items: result.items.map((evaluation) => serializeSchoolEvaluation(evaluation)),
        pagination: result.pagination,
      },
    });
  };

  retrieve = async (request: Request, response: Response): Promise<void> => {
    const evaluation = await this.service.getById(
      request.params.id as string,
      request.user!,
    );
    new Responser(response).send200({ body: serializeSchoolEvaluation(evaluation) });
  };

  update = async (request: Request, response: Response): Promise<void> => {
    const evaluation = await this.service.update(
      request.params.id as string,
      request.user!,
      request.body as UpdateSchoolEvaluationInput,
    );
    new Responser(response).send200({ body: serializeSchoolEvaluation(evaluation) });
  };

  submit = async (request: Request, response: Response): Promise<void> => {
    const evaluation = await this.service.submit(
      request.params.id as string,
      request.user!,
    );
    new Responser(response).send200({ body: serializeSchoolEvaluation(evaluation) });
  };

  review = async (request: Request, response: Response): Promise<void> => {
    const evaluation = await this.service.review(
      request.params.id as string,
      request.user!,
      request.body as ReviewSchoolEvaluationInput,
    );
    new Responser(response).send200({ body: serializeSchoolEvaluation(evaluation) });
  };

  history = async (request: Request, response: Response): Promise<void> => {
    const id = request.params.id as string;
    await this.service.getById(id, request.user!);
    const logs = await this.audit.listEntityHistory('SchoolEvaluation', id, {
      sortOrder: 'asc',
    });
    new Responser(response).send200({
      body: { items: logs.map((log) => serializeAuditLog(log)) },
    });
  };
}

export default EvaluationController;

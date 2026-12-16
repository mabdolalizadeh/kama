import { Responser } from '@mabdolalizadeh/responser';
import type { Request, Response } from 'express';

import type {
  CreateEvaluationCategoryInput,
  CreateEvaluationCriterionInput,
  EvaluationCriteriaQuery,
  UpdateEvaluationCategoryInput,
  UpdateEvaluationCriterionInput,
} from '../../validators/evaluation.validator.js';
import {
  serializeEvaluationCategory,
  serializeEvaluationCriterion,
} from './criteria.serializer.js';
import { CriteriaService } from './criteria.service.js';

export class CriteriaController {
  constructor(private readonly service: CriteriaService = new CriteriaService()) {}

  publicCategories = async (_request: Request, response: Response): Promise<void> => {
    const categories = await this.service.listActiveCategories();
    new Responser(response).send200({
      body: { items: categories.map((category) => serializeEvaluationCategory(category)) },
    });
  };

  publicList = async (request: Request, response: Response): Promise<void> => {
    const criteria = await this.service.listActiveCriteria(
      request.query as unknown as EvaluationCriteriaQuery,
    );
    new Responser(response).send200({
      body: { items: criteria.map((criterion) => serializeEvaluationCriterion(criterion)) },
    });
  };

  adminCategories = async (_request: Request, response: Response): Promise<void> => {
    const categories = await this.service.listAllCategories();
    new Responser(response).send200({
      body: { items: categories.map((category) => serializeEvaluationCategory(category)) },
    });
  };

  createCategory = async (request: Request, response: Response): Promise<void> => {
    const category = await this.service.createCategory(
      request.body as CreateEvaluationCategoryInput,
      request.user!,
    );
    new Responser(response).send201({ body: serializeEvaluationCategory(category) });
  };

  updateCategory = async (request: Request, response: Response): Promise<void> => {
    const category = await this.service.updateCategory(
      request.params.id as string,
      request.body as UpdateEvaluationCategoryInput,
      request.user!,
    );
    new Responser(response).send200({ body: serializeEvaluationCategory(category) });
  };

  adminList = async (_request: Request, response: Response): Promise<void> => {
    const criteria = await this.service.listAllCriteria();
    new Responser(response).send200({
      body: { items: criteria.map((criterion) => serializeEvaluationCriterion(criterion)) },
    });
  };

  create = async (request: Request, response: Response): Promise<void> => {
    const criterion = await this.service.createCriterion(
      request.body as CreateEvaluationCriterionInput,
      request.user!,
    );
    new Responser(response).send201({ body: serializeEvaluationCriterion(criterion) });
  };

  update = async (request: Request, response: Response): Promise<void> => {
    const criterion = await this.service.updateCriterion(
      request.params.id as string,
      request.body as UpdateEvaluationCriterionInput,
      request.user!,
    );
    new Responser(response).send200({ body: serializeEvaluationCriterion(criterion) });
  };

  remove = async (request: Request, response: Response): Promise<void> => {
    await this.service.deactivateCriterion(request.params.id as string, request.user!);
    new Responser(response).send204();
  };
}

export default CriteriaController;

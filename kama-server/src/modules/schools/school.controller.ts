import { Responser } from '@mabdolalizadeh/responser';
import type { Request, Response } from 'express';

import type {
  CreateSchoolInput,
  SchoolQuery,
  UpdateSchoolInput,
} from '../../validators/school.validator.js';
import type { SchoolService } from './school.service.js';
import { SchoolService as DefaultSchoolService } from './school.service.js';

export class SchoolController {
  constructor(private readonly service: SchoolService = new DefaultSchoolService()) {}

  list = async (request: Request, response: Response): Promise<void> => {
    const result = await this.service.list(request.query as unknown as SchoolQuery);

    new Responser(response).send200({ body: result });
  };

  retrieve = async (request: Request, response: Response): Promise<void> => {
    const school = await this.service.getById(request.params.id as string);

    new Responser(response).send200({ body: school });
  };

  create = async (request: Request, response: Response): Promise<void> => {
    const school = await this.service.create(request.body as CreateSchoolInput);

    new Responser(response).send201({ body: school });
  };

  update = async (request: Request, response: Response): Promise<void> => {
    const school = await this.service.update(
      request.params.id as string,
      request.body as UpdateSchoolInput,
    );

    new Responser(response).send200({ body: school });
  };

  remove = async (request: Request, response: Response): Promise<void> => {
    await this.service.remove(request.params.id as string);

    new Responser(response).send204();
  };

  transitionStatus = async (request: Request, response: Response): Promise<void> => {
    const school = await this.service.transitionStatus(request.params.id as string, request.body.status);
    new Responser(response).send200({ body: school });
  };
}

export default SchoolController;

import { Responser } from '@mabdolalizadeh/responser';
import type { Request, Response } from 'express';

import type { SchoolRankingQuery } from '../../validators/ranking.validator.js';
import { SchoolRankingService } from './ranking.service.js';

export class SchoolRankingController {
  constructor(private readonly service: SchoolRankingService = new SchoolRankingService()) {}

  list = async (request: Request, response: Response): Promise<void> => {
    const result = await this.service.getRankings(
      request.query as unknown as SchoolRankingQuery,
    );
    new Responser(response).send200({
      body: {
        items: result.items,
        pagination: result.pagination,
      },
    });
  };

  school = async (request: Request, response: Response): Promise<void> => {
    const result = await this.service.getSchoolRanking(request.params.schoolId as string);
    new Responser(response).send200({ body: result });
  };
}

export default SchoolRankingController;

import { Responser } from '@mabdolalizadeh/responser';
import type { Request, Response } from 'express';

import type {
  AdminSchoolClaimQuery,
  ClaimDecisionInput,
  CreateSchoolClaimInput,
} from '../../validators/claim.validator.js';
import { serializeSchoolClaim } from './claim.serializer.js';
import { ClaimService } from './claim.service.js';

export class ClaimController {
  constructor(private readonly service: ClaimService = new ClaimService()) {}

  submit = async (request: Request, response: Response): Promise<void> => {
    const claim = await this.service.submit(
      request.params.schoolId as string,
      request.user!.id,
      request.body as CreateSchoolClaimInput,
    );

    new Responser(response).send201({ body: serializeSchoolClaim(claim) });
  };

  me = async (request: Request, response: Response): Promise<void> => {
    const claim = await this.service.getLatestForClaimant(
      request.params.schoolId as string,
      request.user!.id,
    );

    new Responser(response).send200({ body: serializeSchoolClaim(claim) });
  };

  adminList = async (request: Request, response: Response): Promise<void> => {
    const result = await this.service.listAdmin(request.query as unknown as AdminSchoolClaimQuery);

    new Responser(response).send200({
      body: {
        items: result.items.map((claim) => serializeSchoolClaim(claim)),
        pagination: result.pagination,
      },
    });
  };

  decide = async (request: Request, response: Response): Promise<void> => {
    const claim = await this.service.decide(
      request.params.id as string,
      request.user!,
      request.body as ClaimDecisionInput,
    );

    new Responser(response).send200({ body: serializeSchoolClaim(claim) });
  };
}

export default ClaimController;

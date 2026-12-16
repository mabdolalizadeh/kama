import { Responser } from '@mabdolalizadeh/responser';
import type { Request, Response } from 'express';

import type {
  AdminSchoolReviewQuery,
  CreateSchoolReviewInput,
  ModerateSchoolReviewInput,
  PublicSchoolReviewQuery,
  UpdateSchoolReviewInput,
} from '../../validators/review.validator.js';
import {
  serializeAdminReview,
  serializeOwnReview,
  serializePublicReview,
} from './review.serializer.js';
import { ReviewService } from './review.service.js';

export class ReviewController {
  constructor(private readonly service: ReviewService = new ReviewService()) {}

  publicList = async (request: Request, response: Response): Promise<void> => {
    const result = await this.service.listPublic(
      request.params.schoolId as string,
      request.query as unknown as PublicSchoolReviewQuery,
    );
    new Responser(response).send200({
      body: {
        items: result.items.map((review) => serializePublicReview(review)),
        pagination: result.pagination,
        summary: result.summary,
      },
    });
  };

  create = async (request: Request, response: Response): Promise<void> => {
    const review = await this.service.create(
      request.params.schoolId as string,
      request.user!.id,
      request.body as CreateSchoolReviewInput,
    );
    new Responser(response).send201({ body: serializeOwnReview(review) });
  };

  update = async (request: Request, response: Response): Promise<void> => {
    const review = await this.service.update(
      request.params.id as string,
      request.user!,
      request.body as UpdateSchoolReviewInput,
    );
    new Responser(response).send200({ body: serializeOwnReview(review) });
  };

  remove = async (request: Request, response: Response): Promise<void> => {
    await this.service.remove(request.params.id as string, request.user!);
    new Responser(response).send204();
  };

  adminList = async (request: Request, response: Response): Promise<void> => {
    const result = await this.service.listAdmin(
      request.query as unknown as AdminSchoolReviewQuery,
    );
    new Responser(response).send200({
      body: {
        items: result.items.map((review) => serializeAdminReview(review)),
        pagination: result.pagination,
      },
    });
  };

  moderate = async (request: Request, response: Response): Promise<void> => {
    const review = await this.service.moderate(
      request.params.id as string,
      request.user!,
      request.body as ModerateSchoolReviewInput,
    );
    new Responser(response).send200({ body: serializeAdminReview(review) });
  };
}

export default ReviewController;

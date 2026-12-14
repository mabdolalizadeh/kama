import { Responser } from '@mabdolalizadeh/responser';
import type { Request, Response } from 'express';

import type { SchoolStatus } from '../../database/models/index.js';
import type {
  CreateSchoolInput,
  FacilityAssignmentInput,
  MediaUploadInput,
  SchoolQuery,
  SchoolSlugParams,
  SchoolStatusUpdateInput,
  UpdateSchoolInput,
} from '../../validators/school.validator.js';
import {
  serializeAdminSchool,
  serializeMedia,
  serializePublicSchool,
} from './school.serializer.js';
import type { SchoolService } from './school.service.js';
import { SchoolService as DefaultSchoolService } from './school.service.js';

export class SchoolController {
  constructor(private readonly service: SchoolService = new DefaultSchoolService()) {}

  list = async (request: Request, response: Response): Promise<void> => {
    const result = await this.service.list(request.query as unknown as SchoolQuery);

    new Responser(response).send200({
      body: {
        items: result.items.map((school) => serializeAdminSchool(school)),
        pagination: result.pagination,
      },
    });
  };

  publicList = async (request: Request, response: Response): Promise<void> => {
    const result = await this.service.list(request.query as unknown as SchoolQuery, {
      publicOnly: true,
    });

    new Responser(response).send200({
      body: {
        items: result.items.map((school) => serializePublicSchool(school)),
        pagination: result.pagination,
      },
    });
  };

  retrieve = async (request: Request, response: Response): Promise<void> => {
    const school = await this.service.getById(request.params.id as string);

    new Responser(response).send200({ body: serializeAdminSchool(school) });
  };

  publicRetrieve = async (request: Request, response: Response): Promise<void> => {
    const { slug } = request.params as unknown as SchoolSlugParams;
    const school = await this.service.getPublicBySlug(slug);

    new Responser(response).send200({ body: serializePublicSchool(school) });
  };

  create = async (request: Request, response: Response): Promise<void> => {
    const school = await this.service.create(request.body as CreateSchoolInput);

    new Responser(response).send201({ body: serializeAdminSchool(school) });
  };

  update = async (request: Request, response: Response): Promise<void> => {
    const school = await this.service.update(
      request.params.id as string,
      request.body as UpdateSchoolInput,
    );

    new Responser(response).send200({ body: serializeAdminSchool(school) });
  };

  remove = async (request: Request, response: Response): Promise<void> => {
    await this.service.remove(request.params.id as string);

    new Responser(response).send204();
  };

  updateStatus = async (request: Request, response: Response): Promise<void> => {
    const { status } = request.body as SchoolStatusUpdateInput;
    const school = await this.service.updateStatus(
      request.params.id as string,
      status as SchoolStatus,
    );

    new Responser(response).send200({ body: serializeAdminSchool(school) });
  };

  // Alias kept for the admin dashboard's status action.
  transitionStatus = async (request: Request, response: Response): Promise<void> => {
    await this.updateStatus(request, response);
  };

  assignFacilities = async (request: Request, response: Response): Promise<void> => {
    const { facilityIds } = request.body as FacilityAssignmentInput;
    const school = await this.service.assignFacilities(request.params.id as string, facilityIds);

    new Responser(response).send200({ body: serializeAdminSchool(school) });
  };

  listFacilities = async (_request: Request, response: Response): Promise<void> => {
    const facilities = await this.service.listFacilities();

    new Responser(response).send200({
      body: {
        items: facilities.map((facility) => ({
          id: facility.id,
          name: facility.name,
          slug: facility.slug,
          category: facility.category,
        })),
      },
    });
  };

  listMedia = async (request: Request, response: Response): Promise<void> => {
    const media = await this.service.listMedia(request.params.id as string);

    new Responser(response).send200({
      body: { items: media.map((item) => serializeMedia(item)) },
    });
  };

  uploadMedia = async (request: Request, response: Response): Promise<void> => {
    const media = await this.service.addMedia(
      request.params.id as string,
      request.body as MediaUploadInput,
    );

    new Responser(response).send201({ body: serializeMedia(media) });
  };

  removeMedia = async (request: Request, response: Response): Promise<void> => {
    await this.service.removeMedia(
      request.params.id as string,
      request.params.mediaId as string,
    );

    new Responser(response).send204();
  };
}

export default SchoolController;

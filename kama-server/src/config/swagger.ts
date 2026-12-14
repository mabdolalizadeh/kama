import { appConfig } from './env.js';

/**
 * OpenAPI document for the implemented API (S2-BE-13).
 *
 * The document is written by hand instead of generated from JSDoc so it stays
 * close to the routes and can be served from both `tsx` (development) and the
 * compiled `dist` build without a glob step.
 */

const errorResponse = {
  description: 'Error response',
  content: {
    'application/json': {
      schema: { $ref: '#/components/schemas/Error' },
    },
  },
};

const pagination = {
  type: 'object',
  properties: {
    page: { type: 'integer', example: 1 },
    limit: { type: 'integer', example: 20 },
    total: { type: 'integer', example: 42 },
    pages: { type: 'integer', example: 3 },
  },
};

const district = {
  type: 'object',
  properties: {
    id: { type: 'string', format: 'uuid' },
    name: { type: 'string', example: 'District 1' },
    province: { type: 'string', example: 'Tehran' },
    city: { type: 'string', example: 'Tehran' },
  },
};

const level = {
  type: 'object',
  properties: {
    id: { type: 'string', format: 'uuid' },
    code: { type: 'string', example: 'primary' },
    name: { type: 'string', example: 'Primary' },
  },
};

const facility = {
  type: 'object',
  properties: {
    id: { type: 'string', format: 'uuid' },
    name: { type: 'string', example: 'Library' },
    slug: { type: 'string', example: 'library' },
    category: { type: 'string', nullable: true, example: 'education' },
  },
};

const media = {
  type: 'object',
  properties: {
    id: { type: 'string', format: 'uuid' },
    url: { type: 'string', example: '/uploads/schools/id/photo.jpg' },
    altText: { type: 'string', nullable: true },
    sortOrder: { type: 'integer', example: 0 },
  },
};

const schoolFields = {
  id: { type: 'string', format: 'uuid' },
  name: { type: 'string', example: 'Kama High School' },
  slug: { type: 'string', example: 'kama-high-school' },
  description: { type: 'string', nullable: true },
  schoolType: { type: 'string', enum: ['public', 'private', 'semi_private'] },
  gender: { type: 'string', enum: ['boys', 'girls', 'mixed'] },
  address: { type: 'string' },
  coordinates: {
    type: 'object',
    properties: {
      latitude: { type: 'number', example: 35.7 },
      longitude: { type: 'number', example: 51.4 },
    },
  },
  tuitionMin: { type: 'integer', nullable: true },
  tuitionMax: { type: 'integer', nullable: true },
  publishedAt: { type: 'string', format: 'date-time', nullable: true },
  district,
  levels: { type: 'array', items: level },
  facilities: { type: 'array', items: facility },
  media: { type: 'array', items: media },
};

const createSchool = {
  type: 'object',
  required: ['name', 'slug', 'address', 'schoolType', 'gender', 'districtId', 'coordinates'],
  properties: {
    name: { type: 'string', minLength: 2, maxLength: 150 },
    slug: { type: 'string', pattern: '^[a-z0-9]+(?:-[a-z0-9]+)*$' },
    description: { type: 'string', maxLength: 5000 },
    address: { type: 'string', minLength: 5, maxLength: 500 },
    schoolType: { type: 'string', enum: ['public', 'private', 'semi_private'] },
    gender: { type: 'string', enum: ['boys', 'girls', 'mixed'] },
    districtId: { type: 'string', format: 'uuid' },
    coordinates: {
      type: 'object',
      required: ['latitude', 'longitude'],
      properties: {
        latitude: { type: 'number', minimum: -90, maximum: 90 },
        longitude: { type: 'number', minimum: -180, maximum: 180 },
      },
    },
    tuitionMin: { type: 'integer', minimum: 0 },
    tuitionMax: { type: 'integer', minimum: 0 },
    status: { type: 'string', enum: ['draft', 'published', 'archived'], default: 'draft' },
    levelIds: { type: 'array', items: { type: 'string', format: 'uuid' } },
    facilityIds: { type: 'array', items: { type: 'string', format: 'uuid' } },
  },
};

const updateSchool = {
  ...createSchool,
  required: [],
};

const listParameters = [
  { name: 'page', in: 'query', schema: { type: 'integer', minimum: 1, default: 1 } },
  { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 100, default: 20 } },
  { name: 'sortBy', in: 'query', schema: { type: 'string', enum: ['name', 'city', 'createdAt', 'tuitionMin'] } },
  { name: 'sortOrder', in: 'query', schema: { type: 'string', enum: ['asc', 'desc'], default: 'desc' } },
  { name: 'search', in: 'query', schema: { type: 'string' }, description: 'School name search (Persian/Arabic variants normalized)' },
  { name: 'city', in: 'query', schema: { type: 'string' } },
  { name: 'districtId', in: 'query', schema: { type: 'string', format: 'uuid' } },
  { name: 'schoolType', in: 'query', schema: { type: 'string', enum: ['public', 'private', 'semi_private'] } },
  { name: 'gender', in: 'query', schema: { type: 'string', enum: ['boys', 'girls', 'mixed'] } },
  { name: 'levelId', in: 'query', schema: { type: 'string', format: 'uuid' } },
  { name: 'facilityId', in: 'query', schema: { type: 'string', format: 'uuid' } },
  { name: 'tuitionMin', in: 'query', schema: { type: 'integer', minimum: 0 } },
  { name: 'tuitionMax', in: 'query', schema: { type: 'integer', minimum: 0 } },
];

const idParameter = {
  name: 'id',
  in: 'path',
  required: true,
  schema: { type: 'string', format: 'uuid' },
};

export const swaggerDocument = {
  openapi: '3.0.3',
  info: {
    title: 'Kama API',
    version: '1.0.0',
    description:
      'School discovery and administration API. Responses use `{ ok: true, body }` or `{ ok: false, error }`.',
  },
  servers: [{ url: appConfig.apiPrefix }],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
    schemas: {
      Error: {
        type: 'object',
        properties: {
          ok: { type: 'boolean', example: false },
          error: { type: 'string' },
          errors: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                field: { type: 'string' },
                message: { type: 'string' },
              },
            },
          },
        },
      },
      Pagination: pagination,
      District: district,
      Level: level,
      Facility: facility,
      Media: media,
      PublicSchool: {
        type: 'object',
        properties: schoolFields,
      },
      AdminSchool: {
        type: 'object',
        properties: {
          ...schoolFields,
          status: { type: 'string', enum: ['draft', 'published', 'archived'] },
          archivedAt: { type: 'string', format: 'date-time', nullable: true },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      AdminSchoolList: {
        type: 'object',
        properties: {
          ok: { type: 'boolean' },
          body: {
            type: 'object',
            properties: {
              items: { type: 'array', items: { $ref: '#/components/schemas/AdminSchool' } },
              pagination: { $ref: '#/components/schemas/Pagination' },
            },
          },
        },
      },
      CreateSchool: createSchool,
      UpdateSchool: updateSchool,
      StatusUpdate: {
        type: 'object',
        required: ['status'],
        properties: { status: { type: 'string', enum: ['draft', 'published', 'archived'] } },
      },
      FacilityAssignment: {
        type: 'object',
        required: ['facilityIds'],
        properties: {
          facilityIds: { type: 'array', items: { type: 'string', format: 'uuid' } },
        },
      },
      MediaUpload: {
        type: 'object',
        required: ['filename', 'mimeType', 'data'],
        properties: {
          filename: { type: 'string', example: 'campus.jpg' },
          mimeType: { type: 'string', enum: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'] },
          data: { type: 'string', description: 'Base64-encoded image bytes (max 5 MB after decoding)' },
          altText: { type: 'string', maxLength: 255 },
          sortOrder: { type: 'integer', minimum: 0, default: 0 },
        },
      },
    },
  },
  paths: {
    '/v1/schools': {
      get: {
        tags: ['Public schools'],
        summary: 'List published schools',
        parameters: listParameters,
        responses: {
          200: {
            description: 'Published schools',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    ok: { type: 'boolean' },
                    body: {
                      type: 'object',
                      properties: {
                        items: { type: 'array', items: { $ref: '#/components/schemas/PublicSchool' } },
                        pagination: { $ref: '#/components/schemas/Pagination' },
                      },
                    },
                  },
                },
              },
            },
          },
          400: errorResponse,
        },
      },
    },
    '/v1/schools/{slug}': {
      get: {
        tags: ['Public schools'],
        summary: 'Retrieve a published school by slug',
        parameters: [
          { name: 'slug', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          200: {
            description: 'Published school',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    ok: { type: 'boolean' },
                    body: { $ref: '#/components/schemas/PublicSchool' },
                  },
                },
              },
            },
          },
          404: errorResponse,
        },
      },
    },
    '/v1/facilities': {
      get: {
        tags: ['Reference data'],
        summary: 'List facilities',
        responses: {
          200: {
            description: 'Facilities',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    ok: { type: 'boolean' },
                    body: {
                      type: 'object',
                      properties: {
                        items: { type: 'array', items: { $ref: '#/components/schemas/Facility' } },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/v1/admin/schools': {
      get: {
        tags: ['Admin schools'],
        summary: 'List all schools',
        security: [{ bearerAuth: [] }],
        parameters: listParameters,
        responses: {
          200: { description: 'All schools', content: { 'application/json': { schema: { $ref: '#/components/schemas/AdminSchoolList' } } } },
          401: errorResponse,
          403: errorResponse,
        },
      },
      post: {
        tags: ['Admin schools'],
        summary: 'Create a school',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateSchool' } } },
        },
        responses: {
          201: { description: 'Created school', content: { 'application/json': { schema: { $ref: '#/components/schemas/AdminSchool' } } } },
          400: errorResponse,
          401: errorResponse,
          403: errorResponse,
          409: errorResponse,
        },
      },
    },
    '/v1/admin/schools/{id}': {
      get: {
        tags: ['Admin schools'],
        summary: 'Retrieve a school',
        security: [{ bearerAuth: [] }],
        parameters: [idParameter],
        responses: {
          200: { description: 'School', content: { 'application/json': { schema: { $ref: '#/components/schemas/AdminSchool' } } } },
          404: errorResponse,
        },
      },
      patch: {
        tags: ['Admin schools'],
        summary: 'Update a school',
        security: [{ bearerAuth: [] }],
        parameters: [idParameter],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/UpdateSchool' } } },
        },
        responses: {
          200: { description: 'Updated school', content: { 'application/json': { schema: { $ref: '#/components/schemas/AdminSchool' } } } },
          400: errorResponse,
          404: errorResponse,
          409: errorResponse,
        },
      },
      delete: {
        tags: ['Admin schools'],
        summary: 'Soft-delete a school',
        security: [{ bearerAuth: [] }],
        parameters: [idParameter],
        responses: { 204: { description: 'Deleted' }, 404: errorResponse },
      },
    },
    '/v1/admin/schools/{id}/status': {
      patch: {
        tags: ['Admin schools'],
        summary: 'Change publication status',
        description:
          'Allowed transitions: `draft → published`, `published → archived`, `archived → draft` and `archived → published`.',
        security: [{ bearerAuth: [] }],
        parameters: [idParameter],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/StatusUpdate' } } },
        },
        responses: {
          200: { description: 'Updated school', content: { 'application/json': { schema: { $ref: '#/components/schemas/AdminSchool' } } } },
          400: errorResponse,
          404: errorResponse,
          409: errorResponse,
        },
      },
    },
    '/v1/admin/schools/{id}/facilities': {
      put: {
        tags: ['Admin schools'],
        summary: 'Replace the facilities assigned to a school',
        security: [{ bearerAuth: [] }],
        parameters: [idParameter],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/FacilityAssignment' } } },
        },
        responses: {
          200: { description: 'Updated school', content: { 'application/json': { schema: { $ref: '#/components/schemas/AdminSchool' } } } },
          400: errorResponse,
          404: errorResponse,
        },
      },
    },
    '/v1/admin/schools/{id}/media': {
      get: {
        tags: ['Admin schools'],
        summary: 'List school media',
        security: [{ bearerAuth: [] }],
        parameters: [idParameter],
        responses: {
          200: {
            description: 'Media',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    ok: { type: 'boolean' },
                    body: {
                      type: 'object',
                      properties: {
                        items: { type: 'array', items: { $ref: '#/components/schemas/Media' } },
                      },
                    },
                  },
                },
              },
            },
          },
          404: errorResponse,
        },
      },
      post: {
        tags: ['Admin schools'],
        summary: 'Upload a school image',
        security: [{ bearerAuth: [] }],
        parameters: [idParameter],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/MediaUpload' } } },
        },
        responses: {
          201: { description: 'Stored media', content: { 'application/json': { schema: { $ref: '#/components/schemas/Media' } } } },
          400: errorResponse,
          404: errorResponse,
          413: errorResponse,
        },
      },
    },
    '/v1/admin/schools/{id}/media/{mediaId}': {
      delete: {
        tags: ['Admin schools'],
        summary: 'Delete a school image',
        security: [{ bearerAuth: [] }],
        parameters: [
          idParameter,
          { name: 'mediaId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
        ],
        responses: { 204: { description: 'Deleted' }, 404: errorResponse },
      },
    },
  },
};

export default swaggerDocument;

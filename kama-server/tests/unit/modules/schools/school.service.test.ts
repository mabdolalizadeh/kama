import assert from 'node:assert/strict';
import { afterEach, describe, it, mock } from 'node:test';

process.env.NODE_ENV = 'test';
process.env.DB_NAME = 'kama_test';
process.env.DB_USER = 'kama_test';
process.env.DB_PASSWORD = 'kama_test';
process.env.JWT_ACCESS_SECRET = 'a'.repeat(32);
process.env.JWT_REFRESH_SECRET = 'b'.repeat(32);
process.env.COOKIE_SECRET = 'c'.repeat(32);

const { SchoolService } = await import('../../../../src/modules/schools/school.service.js');
const { default: School } = await import('../../../../src/database/models/school.model.js');
const { default: SchoolLevelMapping } =
  await import('../../../../src/database/models/school-level-mapping.model.js');
const { AppError } = await import('../../../../src/utils/app-error.js');

type FindAndCountAll = (...args: unknown[]) => Promise<{ rows: unknown[]; count: number }>;

const schoolModel = School as unknown as {
  findAndCountAll: FindAndCountAll;
  findByPk: (...args: unknown[]) => Promise<unknown>;
  findOne: (...args: unknown[]) => Promise<unknown>;
  create: (...args: unknown[]) => Promise<unknown>;
};

const levelMappingModel = SchoolLevelMapping as unknown as {
  destroy: (...args: unknown[]) => Promise<number>;
  bulkCreate: (...args: unknown[]) => Promise<unknown[]>;
};

const createInput = {
  name: 'Kama High School',
  slug: 'kama-high-school',
  address: 'Valiasr Street, No. 12',
  schoolType: 'private' as const,
  gender: 'mixed' as const,
  districtId: '3f1c2a9e-5b7d-4c8e-9f0a-1b2c3d4e5f60',
  coordinates: { latitude: 35.7, longitude: 51.4 },
};

afterEach(() => {
  mock.restoreAll();
});

describe('SchoolService.list', () => {
  it('returns items with pagination metadata', async () => {
    mock.method(schoolModel, 'findAndCountAll', async () => ({
      rows: [{ id: 'school-1' }],
      count: 25,
    }));

    const result = await new SchoolService().list({
      page: 2,
      limit: 10,
      sortBy: 'name',
      sortOrder: 'asc',
    });

    assert.equal(result.items.length, 1);
    assert.deepEqual(result.pagination, { page: 2, limit: 10, total: 25, pages: 3 });
  });
});

describe('SchoolService.getById', () => {
  it('throws 404 when the school does not exist', async () => {
    mock.method(schoolModel, 'findByPk', async () => null);

    await assert.rejects(
      () => new SchoolService().getById('missing-id'),
      (error: unknown) => error instanceof AppError && error.statusCode === 404,
    );
  });
});

describe('SchoolService.create', () => {
  it('rejects a duplicate slug before creating anything', async () => {
    mock.method(schoolModel, 'findOne', async () => ({ id: 'existing' }));

    let createCalled = false;
    mock.method(schoolModel, 'create', async () => {
      createCalled = true;
      return { id: 'new-id' };
    });

    await assert.rejects(
      () => new SchoolService().create(createInput),
      (error: unknown) => error instanceof AppError && error.statusCode === 409,
    );

    assert.equal(createCalled, false);
  });

  it('maps nested coordinates to columns and syncs levels', async () => {
    let payload: Record<string, unknown> | undefined;

    mock.method(schoolModel, 'findOne', async () => null);
    mock.method(schoolModel, 'create', async (values: unknown) => {
      payload = values as Record<string, unknown>;
      return { id: 'new-id' };
    });
    mock.method(schoolModel, 'findByPk', async () => ({ id: 'new-id' }));
    mock.method(levelMappingModel, 'destroy', async () => 0);
    mock.method(levelMappingModel, 'bulkCreate', async () => []);

    await new SchoolService().create({
      ...createInput,
      levelIds: ['level-1'],
    });

    assert.equal(payload?.latitude, 35.7);
    assert.equal(payload?.longitude, 51.4);
    assert.equal('coordinates' in (payload ?? {}), false);
    assert.equal('levelIds' in (payload ?? {}), false);
  });
});

describe('SchoolService.update', () => {
  it('throws 404 when the school does not exist', async () => {
    mock.method(schoolModel, 'findByPk', async () => null);

    await assert.rejects(
      () => new SchoolService().update('missing-id', { name: 'New name' }),
      (error: unknown) => error instanceof AppError && error.statusCode === 404,
    );
  });

  it('rejects changing the slug to a value used by another school', async () => {
    mock.method(schoolModel, 'findByPk', async () => ({
      id: 'school-1',
      slug: 'old-slug',
      update: async () => undefined,
    }));
    mock.method(schoolModel, 'findOne', async () => ({ id: 'school-2' }));

    await assert.rejects(
      () => new SchoolService().update('school-1', { slug: 'taken-slug' }),
      (error: unknown) => error instanceof AppError && error.statusCode === 409,
    );
  });
});

describe('SchoolService.remove', () => {
  it('soft-deletes an existing school', async () => {
    let destroyed = false;

    mock.method(schoolModel, 'findByPk', async () => ({
      id: 'school-1',
      destroy: async () => {
        destroyed = true;
      },
    }));

    await new SchoolService().remove('school-1');

    assert.equal(destroyed, true);
  });

  it('throws 404 when the school does not exist', async () => {
    mock.method(schoolModel, 'findByPk', async () => null);

    await assert.rejects(
      () => new SchoolService().remove('missing-id'),
      (error: unknown) => error instanceof AppError && error.statusCode === 404,
    );
  });
});

describe('SchoolService.transitionStatus', () => {
  it('records publication time and returns the updated school', async () => {
    let updated: Record<string, unknown> | undefined;
    const school = { id: 'school-1', status: 'draft', update: async (values: Record<string, unknown>) => { updated = values; } };
    mock.method(schoolModel, 'findByPk', async () => school);
    const result = await new SchoolService().transitionStatus('school-1', 'published' as never);
    assert.equal(updated?.status, 'published');
    assert.ok(updated?.publishedAt instanceof Date);
    assert.equal(result, school);
  });

  it('rejects invalid transitions', async () => {
    const school = { id: 'school-1', status: 'draft', update: async () => assert.fail('must not update') };
    mock.method(schoolModel, 'findByPk', async () => school);
    await assert.rejects(() => new SchoolService().transitionStatus('school-1', 'archived' as never),
      (error: unknown) => error instanceof AppError && error.statusCode === 409);
  });
});

import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it, mock } from 'node:test';

process.env.NODE_ENV = 'test';
process.env.DB_NAME = 'kama_test';
process.env.DB_USER = 'kama_test';
process.env.DB_PASSWORD = 'kama_test';
process.env.JWT_ACCESS_SECRET = 'a'.repeat(32);
process.env.JWT_REFRESH_SECRET = 'b'.repeat(32);
process.env.COOKIE_SECRET = 'c'.repeat(32);

const { SchoolService, buildSearchVariants } = await import(
  '../../../../src/modules/schools/school.service.js'
);
const { default: sequelize } = await import('../../../../src/config/database.config.js');
const { default: School } = await import('../../../../src/database/models/school.model.js');
const { default: SchoolLevelMapping } =
  await import('../../../../src/database/models/school-level-mapping.model.js');
const { default: SchoolFacility } =
  await import('../../../../src/database/models/school-facility.model.js');
const { default: Facility } = await import('../../../../src/database/models/facility.model.js');
const { SchoolStatus } = await import('../../../../src/database/models/index.js');
const { AppError } = await import('../../../../src/utils/app-error.js');

type FindAndCountAll = (...args: unknown[]) => Promise<{ rows: unknown[]; count: number }>;

const schoolModel = School as unknown as {
  findAndCountAll: FindAndCountAll;
  findByPk: (...args: unknown[]) => Promise<unknown>;
  findOne: (...args: unknown[]) => Promise<unknown>;
  create: (...args: unknown[]) => Promise<unknown>;
};

const levelMappingModel = SchoolLevelMapping as unknown as {
  findAll: (...args: unknown[]) => Promise<unknown[]>;
  destroy: (...args: unknown[]) => Promise<number>;
  bulkCreate: (...args: unknown[]) => Promise<unknown[]>;
};

const facilityMappingModel = SchoolFacility as unknown as {
  findAll: (...args: unknown[]) => Promise<unknown[]>;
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

beforeEach(() => {
  // The service wraps related writes in a transaction. Tests replace it with a
  // callback runner so no real database connection is required.
  mock.method(
    sequelize,
    'transaction',
    async (callback: (transaction: unknown) => Promise<unknown>) =>
      callback({ LOCK: { UPDATE: 'UPDATE' } }),
  );
});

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
    mock.method(levelMappingModel, 'findAll', async () => []);
    mock.method(levelMappingModel, 'destroy', async () => 0);
    mock.method(levelMappingModel, 'bulkCreate', async () => []);
    mock.method(facilityMappingModel, 'findAll', async () => []);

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

  it('does not delete existing levels when adding a new level fails', async () => {
    let destroyCalled = false;

    mock.method(schoolModel, 'findByPk', async () => ({
      id: 'school-1',
      slug: 'old-slug',
      update: async () => undefined,
    }));
    mock.method(levelMappingModel, 'findAll', async () => [{ schoolLevelId: 'old-level' }]);
    mock.method(levelMappingModel, 'bulkCreate', async () => {
      throw new Error('foreign key violation');
    });
    mock.method(levelMappingModel, 'destroy', async () => {
      destroyCalled = true;
      return 0;
    });

    await assert.rejects(
      () => new SchoolService().update('school-1', { levelIds: ['new-level'] }),
      /foreign key violation/,
    );
    assert.equal(destroyCalled, false);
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

describe('SchoolService.list visibility and search', () => {
  it('restricts public listings to published schools', async () => {
    let received: Record<string, unknown> | undefined;

    mock.method(schoolModel, 'findAndCountAll', async (options: unknown) => {
      received = options as Record<string, unknown>;
      return { rows: [], count: 0 };
    });

    await new SchoolService().list(
      { page: 1, limit: 20, sortBy: 'createdAt', sortOrder: 'desc' },
      { publicOnly: true },
    );

    assert.equal((received?.where as Record<string, unknown>).status, SchoolStatus.PUBLISHED);
  });

  it('builds Persian and Arabic search variants', () => {
    const variants = buildSearchVariants('مدرسه ي ك');

    assert.ok(variants.includes('مدرسه ي ك'));
    assert.ok(variants.some((variant) => variant.includes('ی')));
    assert.ok(variants.some((variant) => variant.includes('ک')));
  });
});

describe('SchoolService.getPublicBySlug', () => {
  it('only returns published schools', async () => {
    let received: Record<string, unknown> | undefined;

    mock.method(schoolModel, 'findOne', async (options: unknown) => {
      received = options as Record<string, unknown>;
      return null;
    });

    await assert.rejects(
      () => new SchoolService().getPublicBySlug('missing-school'),
      (error: unknown) => error instanceof AppError && error.statusCode === 404,
    );

    assert.equal((received?.where as Record<string, unknown>).status, SchoolStatus.PUBLISHED);
  });
});

describe('SchoolService.updateStatus', () => {
  it('publishes a draft school and records the timestamp', async () => {
    let saved = false;
    const school = {
      id: 'school-1',
      status: SchoolStatus.DRAFT,
      publishedAt: null,
      archivedAt: null,
      save: async () => {
        saved = true;
      },
    };

    mock.method(schoolModel, 'findByPk', async () => school);

    await new SchoolService().updateStatus('school-1', SchoolStatus.PUBLISHED);

    assert.equal(school.status, SchoolStatus.PUBLISHED);
    assert.ok(school.publishedAt instanceof Date);
    assert.equal(saved, true);
  });

  it('rejects a draft-to-archived transition', async () => {
    mock.method(schoolModel, 'findByPk', async () => ({
      id: 'school-1',
      status: SchoolStatus.DRAFT,
      save: async () => undefined,
    }));

    await assert.rejects(
      () => new SchoolService().updateStatus('school-1', SchoolStatus.ARCHIVED),
      (error: unknown) => error instanceof AppError && error.statusCode === 409,
    );
  });

  it('preserves the original first-publication timestamp on republish', async () => {
    const publishedAt = new Date('2026-01-01T00:00:00.000Z');
    const school = {
      id: 'school-1',
      status: SchoolStatus.ARCHIVED,
      publishedAt,
      archivedAt: new Date('2026-02-01T00:00:00.000Z'),
      save: async () => undefined,
    };

    mock.method(schoolModel, 'findByPk', async () => school);

    await new SchoolService().updateStatus('school-1', SchoolStatus.PUBLISHED);

    assert.equal(school.publishedAt, publishedAt);
    assert.equal(school.archivedAt, null);
  });
});

describe('SchoolService.assignFacilities', () => {
  it('rejects unknown facility ids', async () => {
    mock.method(schoolModel, 'findByPk', async () => ({ id: 'school-1' }));
    mock.method(Facility, 'findAll', async () => [{ id: 'known-facility' }]);

    await assert.rejects(
      () => new SchoolService().assignFacilities('school-1', ['missing-facility']),
      (error: unknown) => error instanceof AppError && error.statusCode === 400,
    );
  });
});

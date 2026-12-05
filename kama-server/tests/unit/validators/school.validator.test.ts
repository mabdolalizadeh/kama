import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { idParamSchema } from '../../../src/validators/common.validator.js';
import {
  createSchoolSchema,
  schoolQuerySchema,
  updateSchoolSchema,
} from '../../../src/validators/school.validator.js';

const validSchool = {
  name: '  Kama High School  ',
  slug: 'kama-high-school',
  address: 'Valiasr Street, No. 12',
  schoolType: 'private',
  gender: 'mixed',
  districtId: '3f1c2a9e-5b7d-4c8e-9f0a-1b2c3d4e5f60',
  coordinates: { latitude: 35.7, longitude: 51.4 },
};

describe('createSchoolSchema', () => {
  it('accepts a valid payload and trims text fields', () => {
    const result = createSchoolSchema.safeParse(validSchool);

    assert.equal(result.success, true);
    assert.equal(result.success && result.data.name, 'Kama High School');
  });

  it('rejects a missing required field', () => {
    const payload = Object.fromEntries(
      Object.entries(validSchool).filter(([key]) => key !== 'name'),
    );
    const result = createSchoolSchema.safeParse(payload);

    assert.equal(result.success, false);
  });

  it('rejects an unknown school type', () => {
    const result = createSchoolSchema.safeParse({ ...validSchool, schoolType: 'unknown' });

    assert.equal(result.success, false);
  });

  it('rejects an invalid slug', () => {
    const result = createSchoolSchema.safeParse({ ...validSchool, slug: 'Kama School' });

    assert.equal(result.success, false);
  });

  it('accepts level and facility ids', () => {
    const result = createSchoolSchema.safeParse({
      ...validSchool,
      levelIds: ['3f1c2a9e-5b7d-4c8e-9f0a-1b2c3d4e5f60'],
      facilityIds: ['7a9e1b2c-3d4e-5f60-8a9b-0c1d2e3f4a5b'],
    });

    assert.equal(result.success, true);
  });

  it('rejects duplicate level ids', () => {
    const id = '3f1c2a9e-5b7d-4c8e-9f0a-1b2c3d4e5f60';
    const result = createSchoolSchema.safeParse({ ...validSchool, levelIds: [id, id] });

    assert.equal(result.success, false);
  });

  it('rejects out-of-range coordinates', () => {
    const result = createSchoolSchema.safeParse({
      ...validSchool,
      coordinates: { latitude: 120, longitude: 200 },
    });

    assert.equal(result.success, false);

    if (!result.success) {
      const fields = result.error.issues.map((issue) => issue.path.join('.'));

      assert.ok(fields.includes('coordinates.latitude'));
      assert.ok(fields.includes('coordinates.longitude'));
    }
  });

  it('rejects a tuition range where the minimum is greater than the maximum', () => {
    const result = createSchoolSchema.safeParse({
      ...validSchool,
      tuitionMin: 20_000_000,
      tuitionMax: 10_000_000,
    });

    assert.equal(result.success, false);
    assert.equal(result.success === false && result.error.issues[0]?.path.join('.'), 'tuitionMax');
  });

  it('accepts a valid tuition range', () => {
    const result = createSchoolSchema.safeParse({
      ...validSchool,
      tuitionMin: 10_000_000,
      tuitionMax: 20_000_000,
    });

    assert.equal(result.success, true);
  });

  it('strips unknown fields', () => {
    const result = createSchoolSchema.safeParse({ ...validSchool, isAdmin: true });

    assert.equal(result.success, true);
    assert.equal(result.success && 'isAdmin' in result.data, false);
  });
});

describe('updateSchoolSchema', () => {
  it('accepts a partial payload', () => {
    const result = updateSchoolSchema.safeParse({ name: 'Kama High School (North)' });

    assert.equal(result.success, true);
  });

  it('rejects an empty payload', () => {
    const result = updateSchoolSchema.safeParse({});

    assert.equal(result.success, false);
    assert.equal(
      result.success === false && result.error.issues[0]?.message,
      'At least one field must be provided',
    );
  });

  it('rejects an invalid tuition range', () => {
    const result = updateSchoolSchema.safeParse({ tuitionMin: 5, tuitionMax: 1 });

    assert.equal(result.success, false);
  });
});

describe('schoolQuerySchema', () => {
  it('applies pagination defaults', () => {
    assert.deepEqual(schoolQuerySchema.parse({}), {
      page: 1,
      limit: 20,
      sortOrder: 'desc',
      sortBy: 'createdAt',
    });
  });

  it('coerces numeric query strings', () => {
    const result = schoolQuerySchema.parse({ page: '2', limit: '10' });

    assert.equal(result.page, 2);
    assert.equal(result.limit, 10);
  });

  it('rejects a limit above the maximum', () => {
    assert.equal(schoolQuerySchema.safeParse({ limit: '500' }).success, false);
  });

  it('rejects an unknown sort field', () => {
    assert.equal(schoolQuerySchema.safeParse({ sortBy: 'passwordHash' }).success, false);
  });

  it('strips unknown query parameters', () => {
    const result = schoolQuerySchema.parse({ page: '1', includeDeleted: 'true' });

    assert.equal('includeDeleted' in result, false);
  });
});

describe('idParamSchema', () => {
  it('accepts a valid UUID', () => {
    const result = idParamSchema.safeParse({ id: '3f1c2a9e-5b7d-4c8e-9f0a-1b2c3d4e5f60' });

    assert.equal(result.success, true);
  });

  it('rejects a non-UUID identifier', () => {
    assert.equal(idParamSchema.safeParse({ id: 'not-a-uuid' }).success, false);
  });
});

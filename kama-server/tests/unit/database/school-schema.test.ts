import assert from 'node:assert/strict';
import { after, describe, it } from 'node:test';

// The env schema is parsed when the database config is imported, so provide a
// minimal test environment before loading the models.
process.env.NODE_ENV = 'test';
process.env.DB_NAME = 'kama_test';
process.env.DB_USER = 'kama_test';
process.env.DB_PASSWORD = 'kama_test';
process.env.JWT_ACCESS_SECRET = 'a'.repeat(32);
process.env.JWT_REFRESH_SECRET = 'b'.repeat(32);
process.env.COOKIE_SECRET = 'c'.repeat(32);

const models = await import('../../../src/database/models/index.js');

const baseSchool = () => ({
  name: 'Kama High School',
  slug: 'kama-high-school',
  description: null,
  schoolType: models.SchoolType.PRIVATE,
  gender: models.SchoolGender.MIXED,
  districtId: '3f1c2a9e-5b7d-4c8e-9f0a-1b2c3d4e5f60',
  address: 'Valiasr Street, No. 12',
  latitude: 35.7,
  longitude: 51.4,
  tuitionMin: null,
  tuitionMax: null,
  status: models.SchoolStatus.DRAFT,
});

after(async () => {
  await models.sequelize.close();
});

describe('school database schema', () => {
  it('requires a unique school slug', () => {
    const slug = models.School.getAttributes().slug;

    assert.equal(slug?.allowNull, false);
    assert.equal(slug?.unique, true);
  });

  it('defines the school publication states', () => {
    assert.deepEqual(Object.values(models.SchoolStatus), ['draft', 'published', 'archived']);
    assert.equal(models.School.getAttributes().status?.defaultValue, models.SchoolStatus.DRAFT);
  });

  it('links every school to a district', () => {
    const districtId = models.School.getAttributes().districtId;

    assert.equal(districtId?.allowNull, false);
    assert.equal(models.School.associations.district?.associationType, 'BelongsTo');
    assert.equal(models.District.associations.schools?.associationType, 'HasMany');
  });

  it('supports multiple educational levels through a mapping table', () => {
    assert.equal(models.School.associations.levels?.associationType, 'BelongsToMany');
    assert.deepEqual([...models.SchoolLevelMapping.primaryKeyAttributes].sort(), [
      'schoolId',
      'schoolLevelId',
    ]);
  });

  it('supports facilities through a mapping table', () => {
    assert.equal(models.School.associations.facilities?.associationType, 'BelongsToMany');
    assert.deepEqual([...models.SchoolFacility.primaryKeyAttributes].sort(), [
      'facilityId',
      'schoolId',
    ]);
  });

  it('keeps district codes unique inside a city', () => {
    const indexes = models.District.options.indexes ?? [];
    const uniqueLocation = indexes.find((index) => index.name === 'districts_location_code_unique');

    assert.ok(uniqueLocation);
    assert.equal(uniqueLocation.unique, true);
  });

  it('validates the tuition range on the model', async () => {
    const school = models.School.build({
      ...baseSchool(),
      tuitionMin: 10_000_000,
      tuitionMax: 5_000_000,
    });

    await assert.rejects(
      () => school.validate(),
      (error: Error & { errors?: { path: string }[] }) =>
        error.errors?.some((issue) => issue.path === 'tuitionRange') ?? false,
    );
  });

  it('validates coordinate bounds on the model', async () => {
    const school = models.School.build({ ...baseSchool(), latitude: 120 });

    await assert.rejects(
      () => school.validate(),
      (error: Error & { errors?: { path: string }[] }) =>
        error.errors?.some((issue) => issue.path === 'latitude') ?? false,
    );
  });
});

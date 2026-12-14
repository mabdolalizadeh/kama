import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';

import * as roleSeeder from '../../../src/database/seeders/20261129000100-default-roles-permissions.js';
import * as referenceSeeder from '../../../src/database/seeders/20261205000010-seed-school-reference-data.js';
import * as sampleSchoolSeeder from '../../../src/database/seeders/20261205000011-seed-sample-schools.js';

const originalNodeEnv = process.env.NODE_ENV;

afterEach(() => {
  if (originalNodeEnv === undefined) {
    delete process.env.NODE_ENV;
  } else {
    process.env.NODE_ENV = originalNodeEnv;
  }
});

const guardQueryInterface = () =>
  new Proxy(
    {},
    {
      get() {
        throw new Error('Seeder down must not touch the database in production');
      },
    },
  );

describe('seeder rollback safety', () => {
  for (const [name, seeder] of [
    ['roles and permissions', roleSeeder],
    ['school reference data', referenceSeeder],
    ['sample schools', sampleSchoolSeeder],
  ] as const) {
    it(`refuses to undo ${name} in production`, async () => {
      process.env.NODE_ENV = 'production';

      await assert.rejects(
        () => seeder.down(guardQueryInterface() as never),
        /Refusing to undo .* in production/,
      );
    });
  }
});

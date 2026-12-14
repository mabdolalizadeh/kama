import { randomUUID } from 'node:crypto';
import type { QueryInterface } from 'sequelize';

/**
 * Reference data for school discovery (S2-BE-10).
 *
 * Idempotent: every insert uses the natural key (`ON CONFLICT ... DO NOTHING`),
 * so running `npm run db:seed` repeatedly is safe.
 */

const TEHRAN_DISTRICT_COUNT = 22;

const levels = [
  { code: 'preschool', name: 'Preschool', sortOrder: 1 },
  { code: 'primary', name: 'Primary', sortOrder: 2 },
  { code: 'lower_secondary', name: 'Lower secondary', sortOrder: 3 },
  { code: 'upper_secondary', name: 'Upper secondary', sortOrder: 4 },
] as const;

const facilities = [
  { name: 'Library', slug: 'library', category: 'education' },
  { name: 'Laboratory', slug: 'laboratory', category: 'education' },
  { name: 'Computer room', slug: 'computer-room', category: 'education' },
  { name: 'Sports hall', slug: 'sports-hall', category: 'sports' },
  { name: 'Swimming pool', slug: 'swimming-pool', category: 'sports' },
  { name: 'Auditorium', slug: 'auditorium', category: 'culture' },
  { name: 'Cafeteria', slug: 'cafeteria', category: 'services' },
  { name: 'Prayer room', slug: 'prayer-room', category: 'services' },
] as const;

export async function up(queryInterface: QueryInterface): Promise<void> {
  const now = new Date();

  for (let code = 1; code <= TEHRAN_DISTRICT_COUNT; code += 1) {
    await queryInterface.sequelize.query(
      `INSERT INTO "District" (id, province, city, code, name, created_at, updated_at)
       VALUES (:id, 'Tehran', 'Tehran', :code, :name, :created_at, :updated_at)
       ON CONFLICT (province, city, code) DO NOTHING`,
      {
        replacements: {
          id: randomUUID(),
          code,
          name: `District ${code}`,
          created_at: now,
          updated_at: now,
        },
      },
    );
  }

  for (const level of levels) {
    await queryInterface.sequelize.query(
      `INSERT INTO "SchoolLevel" (id, code, name, sort_order, created_at, updated_at)
       VALUES (:id, :code, :name, :sort_order, :created_at, :updated_at)
       ON CONFLICT (code) DO NOTHING`,
      {
        replacements: {
          id: randomUUID(),
          code: level.code,
          name: level.name,
          sort_order: level.sortOrder,
          created_at: now,
          updated_at: now,
        },
      },
    );
  }

  for (const facility of facilities) {
    await queryInterface.sequelize.query(
      `INSERT INTO "Facility" (id, name, slug, category, created_at, updated_at)
       VALUES (:id, :name, :slug, :category, :created_at, :updated_at)
       ON CONFLICT (slug) DO NOTHING`,
      {
        replacements: {
          id: randomUUID(),
          name: facility.name,
          slug: facility.slug,
          category: facility.category,
          created_at: now,
          updated_at: now,
        },
      },
    );
  }
}

export async function down(queryInterface: QueryInterface): Promise<void> {
  await queryInterface.bulkDelete('Facility', { slug: facilities.map(({ slug }) => slug) });
  await queryInterface.bulkDelete('SchoolLevel', { code: levels.map(({ code }) => code) });
  await queryInterface.sequelize.query(
    `DELETE FROM "District" WHERE province = 'Tehran' AND city = 'Tehran' AND code BETWEEN 1 AND ${TEHRAN_DISTRICT_COUNT}`,
  );
}

import { randomUUID } from 'node:crypto';
import type { QueryInterface } from 'sequelize';

import { assertSeederUndoAllowed } from '../seeder-guards.js';

/**
 * Fictional development schools (S2-BE-10).
 *
 * The names are explicitly marked as samples and every record is seeded as a
 * draft, so development data is never published automatically. In production
 * this seeder is a no-op.
 */

interface SampleSchool {
  name: string;
  slug: string;
  description: string;
  schoolType: 'public' | 'private' | 'semi_private';
  gender: 'boys' | 'girls' | 'mixed';
  districtCode: number;
  address: string;
  latitude: number;
  longitude: number;
  tuitionMin: number | null;
  tuitionMax: number | null;
  levels: string[];
  facilities: string[];
}

const sampleSchools: SampleSchool[] = [
  {
    name: 'Sample School — District 1 (fictional)',
    slug: 'sample-school-district-1',
    description: 'Fictional record used for local development and tests.',
    schoolType: 'public',
    gender: 'mixed',
    districtCode: 1,
    address: 'Sample Street, District 1, Tehran',
    latitude: 35.7,
    longitude: 51.4,
    tuitionMin: null,
    tuitionMax: null,
    levels: ['primary', 'lower_secondary'],
    facilities: ['library', 'computer-room'],
  },
  {
    name: 'Sample School — District 3 (fictional)',
    slug: 'sample-school-district-3',
    description: 'Fictional record used for local development and tests.',
    schoolType: 'private',
    gender: 'girls',
    districtCode: 3,
    address: 'Sample Street, District 3, Tehran',
    latitude: 35.74,
    longitude: 51.42,
    tuitionMin: 12_000_000,
    tuitionMax: 24_000_000,
    levels: ['primary', 'lower_secondary', 'upper_secondary'],
    facilities: ['library', 'laboratory', 'sports-hall'],
  },
  {
    name: 'Sample School — District 6 (fictional)',
    slug: 'sample-school-district-6',
    description: 'Fictional record used for local development and tests.',
    schoolType: 'semi_private',
    gender: 'boys',
    districtCode: 6,
    address: 'Sample Street, District 6, Tehran',
    latitude: 35.72,
    longitude: 51.4,
    tuitionMin: 8_000_000,
    tuitionMax: 16_000_000,
    levels: ['lower_secondary', 'upper_secondary'],
    facilities: ['computer-room', 'cafeteria', 'prayer-room'],
  },
];

const insertSchool = async (
  queryInterface: QueryInterface,
  school: SampleSchool,
  now: Date,
): Promise<void> => {
  await queryInterface.sequelize.query(
    `INSERT INTO "School"
       (id, name, slug, description, school_type, gender, district_id, address,
        latitude, longitude, tuition_min, tuition_max, status, published_at,
        archived_at, created_at, updated_at)
     SELECT :id, :name, :slug, :description, :school_type, :gender, d.id, :address,
            :latitude, :longitude, :tuition_min, :tuition_max, 'draft', NULL, NULL,
            :created_at, :updated_at
     FROM "District" d
     WHERE d.province = 'Tehran' AND d.city = 'Tehran' AND d.code = :district_code
     ON CONFLICT (slug) DO NOTHING`,
    {
      replacements: {
        id: randomUUID(),
        name: school.name,
        slug: school.slug,
        description: school.description,
        school_type: school.schoolType,
        gender: school.gender,
        address: school.address,
        latitude: school.latitude,
        longitude: school.longitude,
        tuition_min: school.tuitionMin,
        tuition_max: school.tuitionMax,
        district_code: school.districtCode,
        created_at: now,
        updated_at: now,
      },
    },
  );

  for (const levelCode of school.levels) {
    await queryInterface.sequelize.query(
      `INSERT INTO "SchoolLevelMapping" (school_id, school_level_id, created_at, updated_at)
       SELECT s.id, l.id, :created_at, :updated_at
       FROM "School" s, "SchoolLevel" l
       WHERE s.slug = :slug AND l.code = :level_code
       ON CONFLICT DO NOTHING`,
      {
        replacements: {
          slug: school.slug,
          level_code: levelCode,
          created_at: now,
          updated_at: now,
        },
      },
    );
  }

  for (const facilitySlug of school.facilities) {
    await queryInterface.sequelize.query(
      `INSERT INTO "SchoolFacility" (school_id, facility_id, created_at, updated_at)
       SELECT s.id, f.id, :created_at, :updated_at
       FROM "School" s, "Facility" f
       WHERE s.slug = :slug AND f.slug = :facility_slug
       ON CONFLICT DO NOTHING`,
      {
        replacements: {
          slug: school.slug,
          facility_slug: facilitySlug,
          created_at: now,
          updated_at: now,
        },
      },
    );
  }
};

export async function up(queryInterface: QueryInterface): Promise<void> {
  if (process.env.NODE_ENV === 'production') {
    return;
  }

  const now = new Date();

  for (const school of sampleSchools) {
    await insertSchool(queryInterface, school, now);
  }
}

export async function down(queryInterface: QueryInterface): Promise<void> {
  assertSeederUndoAllowed('sample schools');

  const slugs = sampleSchools.map(({ slug }) => slug);

  // Only remove pristine sample records. If an administrator edited, published
  // or attached media to a sample school, keep the row instead of destroying
  // real user work.
  await queryInterface.sequelize.query(
    `DELETE FROM "School" s
      WHERE s.slug IN (${slugs.map((_, index) => `:slug${index}`).join(', ')})
        AND s.description = :description
        AND s.published_at IS NULL
        AND s.archived_at IS NULL
        AND s.created_at = s.updated_at
        AND NOT EXISTS (SELECT 1 FROM "SchoolMedia" m WHERE m.school_id = s.id)`,
    {
      replacements: {
        ...Object.fromEntries(slugs.map((slug, index) => [`slug${index}`, slug])),
        description: 'Fictional record used for local development and tests.',
      },
    },
  );
}

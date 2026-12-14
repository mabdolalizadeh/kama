import type { School, SchoolMedia } from '../../database/models/index.js';

type PlainRecord = Record<string, unknown>;

interface WithToJSON {
  toJSON?: () => PlainRecord;
}

const toPlain = (value: unknown): PlainRecord => {
  if (!value || typeof value !== 'object') {
    return {};
  }

  const candidate = value as WithToJSON;
  return typeof candidate.toJSON === 'function' ? candidate.toJSON() : (value as PlainRecord);
};

const toArray = (value: unknown): PlainRecord[] =>
  Array.isArray(value) ? value.map((item) => toPlain(item)) : [];

const optionalNumber = (value: unknown): number | null =>
  typeof value === 'number' ? value : value === null || value === undefined ? null : Number(value);

const serializeMediaList = (value: unknown) => {
  const media = toArray(value)
    .map((item) => ({
      id: item.id as string,
      url: item.url as string,
      altText: (item.altText as string | null) ?? null,
      sortOrder: typeof item.sortOrder === 'number' ? item.sortOrder : Number(item.sortOrder ?? 0),
    }))
    .sort((left, right) => left.sortOrder - right.sortOrder);

  return media;
};

/**
 * Public representation of a school (S2-BE-06 / S2-BE-08).
 *
 * Only fields that are safe for anonymous visitors are returned. Internal
 * columns such as `deletedAt` and the storage key of uploaded media are
 * intentionally omitted.
 */
export const serializePublicSchool = (value: unknown): PlainRecord => {
  const school = toPlain(value);
  const district = toPlain(school.district);
  const levels = toArray(school.levels).map((level) => ({
    id: level.id,
    code: level.code,
    name: level.name,
  }));
  const facilities = toArray(school.facilities).map((facility) => ({
    id: facility.id,
    name: facility.name,
    slug: facility.slug,
    category: (facility.category as string | null) ?? null,
  }));

  return {
    id: school.id,
    name: school.name,
    slug: school.slug,
    description: (school.description as string | null) ?? null,
    schoolType: school.schoolType,
    gender: school.gender,
    address: school.address,
    coordinates: {
      latitude: optionalNumber(school.latitude),
      longitude: optionalNumber(school.longitude),
    },
    tuitionMin: optionalNumber(school.tuitionMin),
    tuitionMax: optionalNumber(school.tuitionMax),
    publishedAt: school.publishedAt ?? null,
    district: school.district
      ? {
          id: district.id,
          name: district.name,
          province: district.province,
          city: district.city,
        }
      : null,
    levels,
    facilities,
    media: serializeMediaList(school.media),
  };
};

/**
 * Administrative representation. It is a superset of the public shape and
 * keeps workflow state (status, archive timestamp) available to the dashboard.
 */
export const serializeAdminSchool = (value: unknown): PlainRecord => {
  const school = toPlain(value);

  return {
    ...serializePublicSchool(school),
    status: school.status,
    archivedAt: school.archivedAt ?? null,
    createdAt: school.createdAt ?? null,
    updatedAt: school.updatedAt ?? null,
  };
};

export const serializePublicSchoolList = (schools: School[]): PlainRecord[] =>
  schools.map((school) => serializePublicSchool(school));

export const serializeMedia = (media: SchoolMedia): PlainRecord => {
  const record = toPlain(media);

  return {
    id: record.id,
    schoolId: record.schoolId,
    url: record.url,
    mimeType: record.mimeType,
    sizeBytes: record.sizeBytes,
    altText: (record.altText as string | null) ?? null,
    sortOrder: record.sortOrder,
    createdAt: record.createdAt ?? null,
  };
};

export { serializeMedia as serializeSchoolMedia };

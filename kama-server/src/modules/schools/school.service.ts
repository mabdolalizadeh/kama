import {
  Op,
  type Includeable,
  type InferAttributes,
  type InferCreationAttributes,
  type Order,
  type Transaction,
  type WhereOptions,
} from 'sequelize';

import {
  District,
  Facility,
  School,
  SchoolFacility,
  SchoolLevel,
  SchoolLevelMapping,
  SchoolMedia,
  SchoolStatus,
  sequelize,
  type SchoolGender,
  type SchoolType,
} from '../../database/models/index.js';
import { AppError } from '../../utils/app-error.js';
import { removeStoredImage, storeImage } from '../../utils/storage.js';
import type {
  CreateSchoolInput,
  MediaUploadInput,
  SchoolQuery,
  UpdateSchoolInput,
} from '../../validators/school.validator.js';

export interface SchoolListResult {
  items: School[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface SchoolListOptions {
  publicOnly?: boolean;
}

const detailIncludes: Includeable[] = [
  { model: District, as: 'district' },
  { model: SchoolLevel, as: 'levels', through: { attributes: [] } },
  { model: Facility, as: 'facilities', through: { attributes: [] } },
  { model: SchoolMedia, as: 'media' },
];

/**
 * Allowed publication transitions (S2-BE-05).
 *
 * Draft schools can be published, published schools can be archived, and an
 * archived school can either be restored to draft or republished. Anything
 * else (e.g. draft → archived) is rejected.
 */
const ALLOWED_TRANSITIONS: Record<SchoolStatus, SchoolStatus[]> = {
  [SchoolStatus.DRAFT]: [SchoolStatus.PUBLISHED],
  [SchoolStatus.PUBLISHED]: [SchoolStatus.ARCHIVED],
  [SchoolStatus.ARCHIVED]: [SchoolStatus.DRAFT, SchoolStatus.PUBLISHED],
};

const PERSIAN_CHARACTER_VARIANTS: Record<string, string[]> = {
  ی: ['ی', 'ي'],
  ي: ['ی', 'ي'],
  ک: ['ک', 'ك'],
  ك: ['ک', 'ك'],
  ه: ['ه', 'ة'],
  ة: ['ه', 'ة'],
  ا: ['ا', 'أ', 'إ', 'آ'],
  أ: ['ا', 'أ', 'إ', 'آ'],
  إ: ['ا', 'أ', 'إ', 'آ'],
  آ: ['ا', 'أ', 'إ', 'آ'],
  و: ['و', 'ؤ'],
  ؤ: ['و', 'ؤ'],
};

const normalizePersian = (value: string): string =>
  [...value]
    .map((character) => {
      const variants = PERSIAN_CHARACTER_VARIANTS[character];
      return variants ? variants[0] : character;
    })
    .join('')
    .replace(/[\u064B-\u0652\u200c]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/**
 * Builds a small set of spelling variants so a search for a Persian word with
 * Arabic characters also matches rows stored with Persian characters (S2-BE-07).
 */
export const buildSearchVariants = (term: string): string[] => {
  const variants = new Set<string>();
  const normalized = normalizePersian(term);

  variants.add(term.trim());
  variants.add(normalized);
  variants.add(normalized.replace(/ی/g, 'ي').replace(/ک/g, 'ك'));
  variants.add(normalized.replace(/ي/g, 'ی').replace(/ك/g, 'ک'));

  return [...variants].filter(Boolean);
};

/**
 * Maps a validated request payload to model columns.
 *
 * The API accepts nested `coordinates`, while the schema stores `latitude` and
 * `longitude`. Join-table ids (`levelIds`, `facilityIds`) are handled by the
 * service, not written as columns.
 */
const toAttributes = (input: UpdateSchoolInput): Partial<InferAttributes<School>> => {
  const attributes: Partial<InferAttributes<School>> = {};

  if (input.name !== undefined) {
    attributes.name = input.name;
  }

  if (input.slug !== undefined) {
    attributes.slug = input.slug;
  }

  if (input.description !== undefined) {
    attributes.description = input.description;
  }

  if (input.address !== undefined) {
    attributes.address = input.address;
  }

  if (input.schoolType !== undefined) {
    attributes.schoolType = input.schoolType as SchoolType;
  }

  if (input.gender !== undefined) {
    attributes.gender = input.gender as SchoolGender;
  }

  if (input.districtId !== undefined) {
    attributes.districtId = input.districtId;
  }

  if (input.coordinates !== undefined) {
    attributes.latitude = input.coordinates.latitude;
    attributes.longitude = input.coordinates.longitude;
  }

  if (input.tuitionMin !== undefined) {
    attributes.tuitionMin = input.tuitionMin;
  }

  if (input.tuitionMax !== undefined) {
    attributes.tuitionMax = input.tuitionMax;
  }

  return attributes;
};

export class SchoolService {
  async list(query: SchoolQuery, options: SchoolListOptions = {}): Promise<SchoolListResult> {
    const {
      page,
      limit,
      sortBy,
      sortOrder,
      search,
      city,
      districtId,
      schoolType,
      gender,
      levelId,
      facilityId,
      tuitionMin,
      tuitionMax,
    } = query;

    const where: Record<symbol | string, unknown> = {};

    if (options.publicOnly) {
      where.status = SchoolStatus.PUBLISHED;
    }

    if (search) {
      where[Op.or] = buildSearchVariants(search).map((variant) => ({
        name: { [Op.iLike]: `%${variant}%` },
      }));
    }

    if (schoolType) {
      where.schoolType = schoolType;
    }

    if (gender) {
      where.gender = gender;
    }

    if (districtId) {
      where.districtId = districtId;
    }

    if (tuitionMin !== undefined) {
      where.tuitionMax = { [Op.gte]: tuitionMin };
    }

    if (tuitionMax !== undefined) {
      where.tuitionMin = { [Op.lte]: tuitionMax };
    }

    const includes: Includeable[] = [
      { model: District, as: 'district' },
      { model: SchoolLevel, as: 'levels', through: { attributes: [] } },
      { model: Facility, as: 'facilities', through: { attributes: [] } },
      { model: SchoolMedia, as: 'media' },
    ];

    const districtInclude = includes[0] as Includeable & { where?: unknown; required?: boolean };

    if (city) {
      districtInclude.where = { city };
      districtInclude.required = true;
    }

    if (levelId) {
      const levelInclude = includes[1] as Includeable & { where?: unknown; required?: boolean };
      levelInclude.where = { id: levelId };
      levelInclude.required = true;
    }

    if (facilityId) {
      const facilityInclude = includes[2] as Includeable & { where?: unknown; required?: boolean };
      facilityInclude.where = { id: facilityId };
      facilityInclude.required = true;
    }

    const order: Order =
      sortBy === 'city'
        ? [[{ model: District, as: 'district' }, 'city', sortOrder]]
        : [[sortBy, sortOrder]];

    const { rows, count } = await School.findAndCountAll({
      where: where as WhereOptions,
      include: includes,
      order,
      limit,
      offset: (page - 1) * limit,
      distinct: true,
    });

    return {
      items: rows,
      pagination: {
        page,
        limit,
        total: count,
        pages: Math.ceil(count / limit),
      },
    };
  }

  async getById(id: string, transaction?: Transaction): Promise<School> {
    const school = await School.findByPk(id, { include: detailIncludes, transaction });

    if (!school) {
      throw new AppError(404, 'School not found');
    }

    return school;
  }

  async getPublicBySlug(slug: string): Promise<School> {
    const school = await School.findOne({
      where: { slug, status: SchoolStatus.PUBLISHED },
      include: detailIncludes,
    });

    if (!school) {
      throw new AppError(404, 'School not found');
    }

    return school;
  }

  async create(input: CreateSchoolInput): Promise<School> {
    await this.assertSlugAvailable(input.slug);

    const schoolId = await sequelize.transaction(async (transaction) => {
      const school = await School.create(
        {
          ...toAttributes(input),
          publishedAt: null,
        } as InferCreationAttributes<School>,
        { transaction },
      );

      await this.replaceLevels(school.id, input.levelIds, transaction);
      await this.replaceFacilities(school.id, input.facilityIds, transaction);

      return school.id;
    });

    return this.getById(schoolId);
  }

  async update(id: string, input: UpdateSchoolInput): Promise<School> {
    await sequelize.transaction(async (transaction) => {
      const school = await School.findByPk(id, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (!school) {
        throw new AppError(404, 'School not found');
      }

      if (input.slug !== undefined && input.slug !== school.slug) {
        await this.assertSlugAvailable(input.slug, id, transaction);
      }

      await school.update(toAttributes(input), { transaction });
      await this.replaceLevels(id, input.levelIds, transaction);
      await this.replaceFacilities(id, input.facilityIds, transaction);
    });

    return this.getById(id);
  }

  async updateStatus(id: string, status: SchoolStatus): Promise<School> {
    await sequelize.transaction(async (transaction) => {
      const school = await School.findByPk(id, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (!school) {
        throw new AppError(404, 'School not found');
      }

      if (school.status !== status) {
        this.applyStatus(school, status);
        await school.save({ transaction });
      }
    });

    return this.getById(id);
  }

  // Alias kept for callers that still use the original transition endpoint name.
  async transitionStatus(id: string, status: SchoolStatus): Promise<School> {
    return this.updateStatus(id, status);
  }

  async remove(id: string): Promise<void> {
    const school = await School.findByPk(id);

    if (!school) {
      throw new AppError(404, 'School not found');
    }

    // `paranoid` on the model turns this into a soft delete.
    await school.destroy();
  }

  async listFacilities(): Promise<Facility[]> {
    return Facility.findAll({ order: [['name', 'ASC']] });
  }

  async assignFacilities(id: string, facilityIds: string[]): Promise<School> {
    await sequelize.transaction(async (transaction) => {
      const school = await School.findByPk(id, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (!school) {
        throw new AppError(404, 'School not found');
      }

      if (facilityIds.length > 0) {
        const existing = await Facility.findAll({
          where: { id: { [Op.in]: facilityIds } },
          attributes: ['id'],
          transaction,
        });
        const existingIds = new Set(existing.map((facility) => facility.id));

        if (facilityIds.some((facilityId) => !existingIds.has(facilityId))) {
          throw new AppError(400, 'One or more facilities do not exist');
        }
      }

      await this.replaceFacilities(id, facilityIds, transaction);
    });

    return this.getById(id);
  }

  async listMedia(schoolId: string): Promise<SchoolMedia[]> {
    await this.assertSchoolExists(schoolId);

    return SchoolMedia.findAll({
      where: { schoolId },
      order: [
        ['sortOrder', 'ASC'],
        ['createdAt', 'ASC'],
      ],
    });
  }

  async addMedia(schoolId: string, input: MediaUploadInput): Promise<SchoolMedia> {
    await this.assertSchoolExists(schoolId);

    const stored = await storeImage({
      schoolId,
      filename: input.filename,
      mimeType: input.mimeType,
      data: input.data,
    });

    return SchoolMedia.create({
      schoolId,
      url: stored.url,
      storageKey: stored.storageKey,
      mimeType: stored.mimeType,
      sizeBytes: stored.sizeBytes,
      altText: input.altText ?? null,
      sortOrder: input.sortOrder,
    });
  }

  async removeMedia(schoolId: string, mediaId: string): Promise<void> {
    const media = await SchoolMedia.findOne({ where: { id: mediaId, schoolId } });

    if (!media) {
      throw new AppError(404, 'Media not found');
    }

    const storageKey = media.storageKey;
    await media.destroy();
    await removeStoredImage(storageKey);
  }

  private applyStatus(school: School, status: SchoolStatus): void {
    const allowed = ALLOWED_TRANSITIONS[school.status] ?? [];

    if (!allowed.includes(status)) {
      throw new AppError(409, `Cannot change school status from ${school.status} to ${status}`);
    }

    school.status = status;

    if (status === SchoolStatus.PUBLISHED) {
      // Preserve the original first-publication timestamp on republish.
      school.publishedAt ??= new Date();
      school.archivedAt = null;
    }

    if (status === SchoolStatus.ARCHIVED) {
      school.archivedAt = new Date();
    }

    if (status === SchoolStatus.DRAFT) {
      school.archivedAt = null;
    }
  }

  private async assertSchoolExists(id: string): Promise<void> {
    const school = await School.findByPk(id, { attributes: ['id'] });

    if (!school) {
      throw new AppError(404, 'School not found');
    }
  }

  private async assertSlugAvailable(
    slug: string,
    excludeId?: string,
    transaction?: Transaction,
  ): Promise<void> {
    const where: WhereOptions = excludeId ? { slug, id: { [Op.ne]: excludeId } } : { slug };

    const existing = await School.findOne({ where, transaction });

    if (existing) {
      throw new AppError(409, 'A school with this slug already exists');
    }
  }

  private async replaceLevels(
    schoolId: string,
    levelIds?: string[],
    transaction?: Transaction,
  ): Promise<void> {
    if (levelIds === undefined) {
      return;
    }

    const desired = new Set(levelIds);
    const existing = await SchoolLevelMapping.findAll({
      where: { schoolId },
      attributes: ['schoolLevelId'],
      transaction,
    });
    const existingIds = new Set(existing.map((mapping) => mapping.schoolLevelId));
    const toAdd = [...desired].filter((schoolLevelId) => !existingIds.has(schoolLevelId));
    const toRemove = [...existingIds].filter((schoolLevelId) => !desired.has(schoolLevelId));

    // Insert additions before removing stale rows so a failed insert (for
    // example an unknown level id) never deletes the school's existing levels.
    if (toAdd.length > 0) {
      await SchoolLevelMapping.bulkCreate(
        toAdd.map((schoolLevelId) => ({ schoolId, schoolLevelId })),
        { transaction },
      );
    }

    if (toRemove.length > 0) {
      await SchoolLevelMapping.destroy({
        where: { schoolId, schoolLevelId: { [Op.in]: toRemove } },
        transaction,
      });
    }
  }

  private async replaceFacilities(
    schoolId: string,
    facilityIds?: string[],
    transaction?: Transaction,
  ): Promise<void> {
    if (facilityIds === undefined) {
      return;
    }

    const desired = new Set(facilityIds);
    const existing = await SchoolFacility.findAll({
      where: { schoolId },
      attributes: ['facilityId'],
      transaction,
    });
    const existingIds = new Set(existing.map((mapping) => mapping.facilityId));
    const toAdd = [...desired].filter((facilityId) => !existingIds.has(facilityId));
    const toRemove = [...existingIds].filter((facilityId) => !desired.has(facilityId));

    // Insert additions before removing stale rows so a failed insert (for
    // example an unknown facility id) never deletes the school's facilities.
    if (toAdd.length > 0) {
      await SchoolFacility.bulkCreate(
        toAdd.map((facilityId) => ({ schoolId, facilityId })),
        { transaction },
      );
    }

    if (toRemove.length > 0) {
      await SchoolFacility.destroy({
        where: { schoolId, facilityId: { [Op.in]: toRemove } },
        transaction,
      });
    }
  }
}

export default SchoolService;

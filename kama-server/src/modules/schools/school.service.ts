import {
  Op,
  type Includeable,
  type InferAttributes,
  type InferCreationAttributes,
  type Order,
  type WhereOptions,
} from 'sequelize';

import {
  District,
  Facility,
  School,
  SchoolFacility,
  SchoolLevel,
  SchoolLevelMapping,
  SchoolGender,
  SchoolStatus,
  SchoolType,
} from '../../database/models/index.js';
import { AppError } from '../../utils/app-error.js';
import type {
  CreateSchoolInput,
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

const detailIncludes: Includeable[] = [
  { model: District, as: 'district' },
  { model: SchoolLevel, as: 'levels', through: { attributes: [] } },
  { model: Facility, as: 'facilities', through: { attributes: [] } },
];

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
  async list(query: SchoolQuery): Promise<SchoolListResult> {
    const { page, limit, sortBy, sortOrder, search, city, schoolType, gender } = query;

    const where: Record<string, unknown> = {};

    if (search) {
      where.name = { [Op.iLike]: `%${search}%` };
    }

    if (schoolType) {
      where.schoolType = schoolType;
    }

    if (gender) {
      where.gender = gender;
    }

    const districtInclude: Includeable = city
      ? { model: District, as: 'district', where: { city }, required: true }
      : { model: District, as: 'district' };

    const order: Order =
      sortBy === 'city'
        ? [[{ model: District, as: 'district' }, 'city', sortOrder]]
        : [[sortBy, sortOrder]];

    const { rows, count } = await School.findAndCountAll({
      where: where as WhereOptions,
      include: [districtInclude],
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

  async getById(id: string): Promise<School> {
    const school = await School.findByPk(id, { include: detailIncludes });

    if (!school) {
      throw new AppError(404, 'School not found');
    }

    return school;
  }

  async create(input: CreateSchoolInput): Promise<School> {
    await this.assertSlugAvailable(input.slug);

    const school = await School.create({
      ...toAttributes(input),
      publishedAt: null,
    } as InferCreationAttributes<School>);

    await this.replaceLevels(school.id, input.levelIds);
    await this.replaceFacilities(school.id, input.facilityIds);

    return this.getById(school.id);
  }

  async update(id: string, input: UpdateSchoolInput): Promise<School> {
    const school = await School.findByPk(id);

    if (!school) {
      throw new AppError(404, 'School not found');
    }

    if (input.slug !== undefined && input.slug !== school.slug) {
      await this.assertSlugAvailable(input.slug, id);
    }

    await school.update(toAttributes(input));
    await this.replaceLevels(id, input.levelIds);
    await this.replaceFacilities(id, input.facilityIds);

    return this.getById(id);
  }

  async remove(id: string): Promise<void> {
    const school = await School.findByPk(id);

    if (!school) {
      throw new AppError(404, 'School not found');
    }

    // `paranoid` on the model turns this into a soft delete.
    await school.destroy();
  }

  async transitionStatus(id: string, status: SchoolStatus): Promise<School> {
    const school = await School.findByPk(id);
    if (!school) throw new AppError(404, 'School not found');

    const transitions: Record<string, string[]> = {
      [SchoolStatus.DRAFT]: [SchoolStatus.PUBLISHED],
      [SchoolStatus.PUBLISHED]: [SchoolStatus.ARCHIVED],
      [SchoolStatus.ARCHIVED]: [SchoolStatus.DRAFT],
    };
    if (!transitions[school.status].includes(status)) {
      throw new AppError(409, `Cannot change school status from ${school.status} to ${status}`);
    }

    await school.update({ status, publishedAt: status === 'published' ? new Date() : null });
    return this.getById(id);
  }

  private async assertSlugAvailable(slug: string, excludeId?: string): Promise<void> {
    const where: WhereOptions = excludeId ? { slug, id: { [Op.ne]: excludeId } } : { slug };

    const existing = await School.findOne({ where });

    if (existing) {
      throw new AppError(409, 'A school with this slug already exists');
    }
  }

  private async replaceLevels(schoolId: string, levelIds?: string[]): Promise<void> {
    if (levelIds === undefined) {
      return;
    }

    await SchoolLevelMapping.destroy({ where: { schoolId } });

    if (levelIds.length > 0) {
      await SchoolLevelMapping.bulkCreate(
        levelIds.map((schoolLevelId) => ({ schoolId, schoolLevelId })),
      );
    }
  }

  private async replaceFacilities(schoolId: string, facilityIds?: string[]): Promise<void> {
    if (facilityIds === undefined) {
      return;
    }

    await SchoolFacility.destroy({ where: { schoolId } });

    if (facilityIds.length > 0) {
      await SchoolFacility.bulkCreate(facilityIds.map((facilityId) => ({ schoolId, facilityId })));
    }
  }
}

export default SchoolService;

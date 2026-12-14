import {
  CreationOptional,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  Model,
} from 'sequelize';

import sequelize from '../../config/database.config.js';

export enum SchoolType {
  PUBLIC = 'public',
  PRIVATE = 'private',
  SEMI_PRIVATE = 'semi_private',
}

export enum SchoolGender {
  BOYS = 'boys',
  GIRLS = 'girls',
  MIXED = 'mixed',
}

export enum SchoolStatus {
  DRAFT = 'draft',
  PUBLISHED = 'published',
  ARCHIVED = 'archived',
}

/**
 * A school profile.
 *
 * Educational levels and facilities are many-to-many and therefore live in the
 * `SchoolLevelMapping` and `SchoolFacility` join tables. `slug` is the stable,
 * human-readable identifier used by public pages, so it is unique.
 *
 * Tuition amounts are whole Toman values (nullable until the school provides
 * them). Coordinates are stored as doubles so they can be used directly by map
 * queries.
 */
class School extends Model<InferAttributes<School>, InferCreationAttributes<School>> {
  declare id: CreationOptional<string>;
  declare name: string;
  declare slug: string;
  declare description: string | null;
  declare schoolType: SchoolType;
  declare gender: SchoolGender;
  declare districtId: string;
  declare address: string;
  declare latitude: number;
  declare longitude: number;
  declare tuitionMin: number | null;
  declare tuitionMax: number | null;
  declare status: SchoolStatus;
  declare publishedAt: Date | null;
  declare archivedAt: Date | null;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
  declare deletedAt: Date | null;
}

function validateTuitionRange(this: School): void {
  if (this.tuitionMin !== null && this.tuitionMax !== null && this.tuitionMin > this.tuitionMax) {
    throw new Error('tuitionMax must be greater than or equal to tuitionMin');
  }
}

School.init(
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    name: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    slug: {
      type: DataTypes.STRING(180),
      allowNull: false,
      unique: true,
      validate: {
        is: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      },
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    schoolType: {
      type: DataTypes.ENUM(...Object.values(SchoolType)),
      allowNull: false,
    },
    gender: {
      type: DataTypes.ENUM(...Object.values(SchoolGender)),
      allowNull: false,
    },
    districtId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'District',
        key: 'id',
      },
      onDelete: 'RESTRICT',
      onUpdate: 'CASCADE',
    },
    address: {
      type: DataTypes.STRING(500),
      allowNull: false,
    },
    latitude: {
      type: DataTypes.DOUBLE,
      allowNull: false,
      validate: {
        min: -90,
        max: 90,
      },
    },
    longitude: {
      type: DataTypes.DOUBLE,
      allowNull: false,
      validate: {
        min: -180,
        max: 180,
      },
    },
    tuitionMin: {
      type: DataTypes.INTEGER,
      allowNull: true,
      validate: {
        min: 0,
      },
    },
    tuitionMax: {
      type: DataTypes.INTEGER,
      allowNull: true,
      validate: {
        min: 0,
      },
    },
    status: {
      type: DataTypes.ENUM(...Object.values(SchoolStatus)),
      allowNull: false,
      defaultValue: SchoolStatus.DRAFT,
    },
    publishedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    archivedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    deletedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'School',
    timestamps: true,
    paranoid: true,
    underscored: true,
    validate: {
      tuitionRange: validateTuitionRange,
    },
    indexes: [
      {
        name: 'schools_district_id_idx',
        fields: ['district_id'],
      },
      {
        name: 'schools_status_idx',
        fields: ['status'],
      },
      {
        name: 'schools_type_gender_idx',
        fields: ['school_type', 'gender'],
      },
    ],
  },
);

export default School;

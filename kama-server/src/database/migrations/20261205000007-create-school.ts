import { DataTypes } from 'sequelize';
import type { MigrationParams } from 'umzug';
import type { QueryInterface } from 'sequelize';

import { addCheckConstraints, dropEnumTypes, timestamps } from '../migration-helpers.js';

const SCHOOL_TYPES = ['public', 'private', 'semi_private'] as const;
const SCHOOL_GENDERS = ['boys', 'girls', 'mixed'] as const;
const SCHOOL_STATUSES = ['draft', 'published', 'archived'] as const;

export const up = async ({ context }: MigrationParams<QueryInterface>): Promise<void> => {
  await context.createTable('School', {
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
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    school_type: {
      type: DataTypes.ENUM(...SCHOOL_TYPES),
      allowNull: false,
    },
    gender: {
      type: DataTypes.ENUM(...SCHOOL_GENDERS),
      allowNull: false,
    },
    district_id: {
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
    },
    longitude: {
      type: DataTypes.DOUBLE,
      allowNull: false,
    },
    tuition_min: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    tuition_max: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM(...SCHOOL_STATUSES),
      allowNull: false,
      defaultValue: 'draft',
    },
    ...timestamps({ paranoid: true }),
  });

  await context.addIndex('School', ['district_id'], {
    name: 'schools_district_id_idx',
  });
  await context.addIndex('School', ['status'], {
    name: 'schools_status_idx',
  });
  await context.addIndex('School', ['school_type', 'gender'], {
    name: 'schools_type_gender_idx',
  });

  await addCheckConstraints(context, 'School', {
    schools_latitude_range: '"latitude" BETWEEN -90 AND 90',
    schools_longitude_range: '"longitude" BETWEEN -180 AND 180',
    schools_tuition_min_nonnegative: '"tuition_min" IS NULL OR "tuition_min" >= 0',
    schools_tuition_max_nonnegative: '"tuition_max" IS NULL OR "tuition_max" >= 0',
    schools_tuition_range:
      '"tuition_min" IS NULL OR "tuition_max" IS NULL OR "tuition_min" <= "tuition_max"',
  });
};

export const down = async ({ context }: MigrationParams<QueryInterface>): Promise<void> => {
  await context.dropTable('School');
  await dropEnumTypes(context, [
    'enum_School_school_type',
    'enum_School_gender',
    'enum_School_status',
  ]);
};

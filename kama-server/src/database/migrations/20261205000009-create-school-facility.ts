import { DataTypes } from 'sequelize';
import type { MigrationParams } from 'umzug';
import type { QueryInterface } from 'sequelize';

import { timestamps } from '../migration-helpers.js';

export const up = async ({ context }: MigrationParams<QueryInterface>): Promise<void> => {
  await context.createTable('SchoolFacility', {
    school_id: {
      type: DataTypes.UUID,
      primaryKey: true,
      allowNull: false,
      references: {
        model: 'School',
        key: 'id',
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    },
    facility_id: {
      type: DataTypes.UUID,
      primaryKey: true,
      allowNull: false,
      references: {
        model: 'Facility',
        key: 'id',
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    },
    ...timestamps(),
  });

  await context.addIndex('SchoolFacility', ['facility_id'], {
    name: 'school_facilities_facility_id_idx',
  });
};

export const down = async ({ context }: MigrationParams<QueryInterface>): Promise<void> => {
  await context.dropTable('SchoolFacility');
};

import { DataTypes } from 'sequelize';
import type { MigrationParams } from 'umzug';
import type { QueryInterface } from 'sequelize';

import { timestamps } from '../migration-helpers.js';

export const up = async ({ context }: MigrationParams<QueryInterface>): Promise<void> => {
  await context.createTable('SchoolLevelMapping', {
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
    school_level_id: {
      type: DataTypes.UUID,
      primaryKey: true,
      allowNull: false,
      references: {
        model: 'SchoolLevel',
        key: 'id',
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    },
    ...timestamps(),
  });

  await context.addIndex('SchoolLevelMapping', ['school_level_id'], {
    name: 'school_level_mappings_level_id_idx',
  });
};

export const down = async ({ context }: MigrationParams<QueryInterface>): Promise<void> => {
  await context.dropTable('SchoolLevelMapping');
};

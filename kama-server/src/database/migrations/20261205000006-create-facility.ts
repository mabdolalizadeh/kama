import { DataTypes } from 'sequelize';
import type { MigrationParams } from 'umzug';
import type { QueryInterface } from 'sequelize';

import { timestamps } from '../migration-helpers.js';

export const up = async ({ context }: MigrationParams<QueryInterface>): Promise<void> => {
  await context.createTable('Facility', {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    name: {
      type: DataTypes.STRING(120),
      allowNull: false,
    },
    slug: {
      type: DataTypes.STRING(140),
      allowNull: false,
      unique: true,
    },
    category: {
      type: DataTypes.STRING(80),
      allowNull: true,
    },
    ...timestamps(),
  });

  await context.addIndex('Facility', ['category'], {
    name: 'facilities_category_idx',
  });
};

export const down = async ({ context }: MigrationParams<QueryInterface>): Promise<void> => {
  await context.dropTable('Facility');
};

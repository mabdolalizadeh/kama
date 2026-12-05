import { DataTypes } from 'sequelize';
import type { MigrationParams } from 'umzug';
import type { QueryInterface } from 'sequelize';

import { addCheckConstraints, timestamps } from '../migration-helpers.js';

export const up = async ({ context }: MigrationParams<QueryInterface>): Promise<void> => {
  await context.createTable('SchoolLevel', {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    code: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    sort_order: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    ...timestamps(),
  });

  await context.addIndex('SchoolLevel', ['sort_order'], {
    name: 'school_levels_sort_order_idx',
  });

  await addCheckConstraints(context, 'SchoolLevel', {
    school_levels_sort_order_nonnegative: '"sort_order" >= 0',
  });
};

export const down = async ({ context }: MigrationParams<QueryInterface>): Promise<void> => {
  await context.dropTable('SchoolLevel');
};

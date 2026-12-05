import { DataTypes } from 'sequelize';
import type { MigrationParams } from 'umzug';
import type { QueryInterface } from 'sequelize';

import { addCheckConstraints, timestamps } from '../migration-helpers.js';

export const up = async ({ context }: MigrationParams<QueryInterface>): Promise<void> => {
  await context.createTable('District', {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    province: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    city: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    code: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    name: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    ...timestamps(),
  });

  await context.addIndex('District', ['province', 'city', 'code'], {
    name: 'districts_location_code_unique',
    unique: true,
  });
  await context.addIndex('District', ['province', 'city'], {
    name: 'districts_location_idx',
  });

  await addCheckConstraints(context, 'District', {
    districts_code_nonnegative: '"code" >= 0',
  });
};

export const down = async ({ context }: MigrationParams<QueryInterface>): Promise<void> => {
  await context.dropTable('District');
};

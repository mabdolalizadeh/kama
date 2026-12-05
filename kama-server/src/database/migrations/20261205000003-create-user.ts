import { DataTypes } from 'sequelize';
import type { MigrationParams } from 'umzug';
import type { QueryInterface } from 'sequelize';

import { dropEnumTypes, timestamps } from '../migration-helpers.js';

const USER_STATUSES = ['active', 'pending', 'suspended', 'deleted'] as const;

export const up = async ({ context }: MigrationParams<QueryInterface>): Promise<void> => {
  await context.createTable('User', {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    first_name: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    last_name: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: true,
      unique: true,
    },
    phone: {
      type: DataTypes.STRING,
      allowNull: true,
      unique: true,
    },
    password_hash: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM(...USER_STATUSES),
      allowNull: false,
    },
    email_verified_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    phone_verified_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    last_login_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    ...timestamps({ paranoid: true }),
  });
};

export const down = async ({ context }: MigrationParams<QueryInterface>): Promise<void> => {
  await context.dropTable('User');
  await dropEnumTypes(context, ['enum_User_status']);
};

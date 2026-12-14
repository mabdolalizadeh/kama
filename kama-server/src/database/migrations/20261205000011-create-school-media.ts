import { DataTypes } from 'sequelize';
import type { QueryInterface } from 'sequelize';
import type { MigrationParams } from 'umzug';

import { timestamps } from '../migration-helpers.js';

/**
 * Images attached to a school (S2-BE-11).
 *
 * `storage_key` points at the file inside the configured storage provider,
 * while `url` is the public address clients use. Keeping both means a file can
 * be moved or cleaned up without breaking the public record.
 */
export const up = async ({ context }: MigrationParams<QueryInterface>): Promise<void> => {
  await context.createTable('SchoolMedia', {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    school_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'School',
        key: 'id',
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    },
    url: {
      type: DataTypes.STRING(1024),
      allowNull: false,
    },
    storage_key: {
      type: DataTypes.STRING(1024),
      allowNull: true,
    },
    mime_type: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    size_bytes: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    alt_text: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    sort_order: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    ...timestamps(),
  });

  await context.addIndex('SchoolMedia', ['school_id'], {
    name: 'school_media_school_id_idx',
  });
};

export const down = async ({ context }: MigrationParams<QueryInterface>): Promise<void> => {
  await context.dropTable('SchoolMedia');
};

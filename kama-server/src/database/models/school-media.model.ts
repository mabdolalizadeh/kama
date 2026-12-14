import {
  CreationOptional,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  Model,
} from 'sequelize';

import sequelize from '../../config/database.config.js';

/**
 * An image attached to a school (S2-BE-11).
 *
 * `storageKey` is the provider-specific object key, while `url` is what the
 * API returns to clients. Records are removed together with their school.
 */
class SchoolMedia extends Model<InferAttributes<SchoolMedia>, InferCreationAttributes<SchoolMedia>> {
  declare id: CreationOptional<string>;
  declare schoolId: string;
  declare url: string;
  declare storageKey: string | null;
  declare mimeType: string;
  declare sizeBytes: number;
  declare altText: string | null;
  declare sortOrder: CreationOptional<number>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

SchoolMedia.init(
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    schoolId: {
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
    storageKey: {
      type: DataTypes.STRING(1024),
      allowNull: true,
    },
    mimeType: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    sizeBytes: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 0,
      },
    },
    altText: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    sortOrder: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: 0,
      },
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
  },
  {
    sequelize,
    tableName: 'SchoolMedia',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        name: 'school_media_school_id_idx',
        fields: ['school_id'],
      },
    ],
  },
);

export default SchoolMedia;

import {
  CreationOptional,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  Model,
} from 'sequelize';

import sequelize from '../../config/database.config.js';

/**
 * Join table between `School` and `SchoolLevel`.
 *
 * Uses a composite primary key so the same level cannot be attached to the
 * same school twice.
 */
class SchoolLevelMapping extends Model<
  InferAttributes<SchoolLevelMapping>,
  InferCreationAttributes<SchoolLevelMapping>
> {
  declare schoolId: string;
  declare schoolLevelId: string;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

SchoolLevelMapping.init(
  {
    schoolId: {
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
    schoolLevelId: {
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
    tableName: 'SchoolLevelMapping',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        name: 'school_level_mappings_level_id_idx',
        fields: ['school_level_id'],
      },
    ],
  },
);

export default SchoolLevelMapping;

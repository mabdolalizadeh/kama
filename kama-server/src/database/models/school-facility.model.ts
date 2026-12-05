import {
  CreationOptional,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  Model,
} from 'sequelize';

import sequelize from '../../config/database.config.js';

/**
 * Join table between `School` and `Facility`.
 *
 * Uses a composite primary key so a facility is listed at most once per school.
 */
class SchoolFacility extends Model<
  InferAttributes<SchoolFacility>,
  InferCreationAttributes<SchoolFacility>
> {
  declare schoolId: string;
  declare facilityId: string;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

SchoolFacility.init(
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
    facilityId: {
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
    tableName: 'SchoolFacility',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        name: 'school_facilities_facility_id_idx',
        fields: ['facility_id'],
      },
    ],
  },
);

export default SchoolFacility;

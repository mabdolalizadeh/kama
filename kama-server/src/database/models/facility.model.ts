import {
  CreationOptional,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  Model,
} from 'sequelize';

import sequelize from '../../config/database.config.js';

/**
 * A reusable facility (library, pool, laboratory, ...).
 *
 * Schools attach facilities through `SchoolFacility`, so the same facility row
 * is shared instead of duplicating free-text names per school.
 */
class Facility extends Model<InferAttributes<Facility>, InferCreationAttributes<Facility>> {
  declare id: CreationOptional<string>;
  declare name: string;
  declare slug: string;
  declare category: string | null;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

Facility.init(
  {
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
    tableName: 'Facility',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        name: 'facilities_category_idx',
        fields: ['category'],
      },
    ],
  },
);

export default Facility;

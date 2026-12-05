import {
  CreationOptional,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  Model,
} from 'sequelize';

import sequelize from '../../config/database.config.js';

/**
 * Educational level offered by a school (preschool, primary, ...).
 *
 * A school can offer several levels, so levels live in their own table and are
 * connected through `SchoolLevelMapping` instead of a single column.
 *
 * Expected `code` values: `preschool`, `primary`, `lower_secondary`,
 * `upper_secondary`. Seeding them is a separate data task.
 */
class SchoolLevel extends Model<
  InferAttributes<SchoolLevel>,
  InferCreationAttributes<SchoolLevel>
> {
  declare id: CreationOptional<string>;
  declare code: string;
  declare name: string;
  declare sortOrder: CreationOptional<number>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

SchoolLevel.init(
  {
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
    tableName: 'SchoolLevel',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        name: 'school_levels_sort_order_idx',
        fields: ['sort_order'],
      },
    ],
  },
);

export default SchoolLevel;

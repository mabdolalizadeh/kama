import {
  CreationOptional,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  Model,
} from 'sequelize';

import sequelize from '../../config/database.config.js';

/**
 * Administrative district a school belongs to.
 *
 * Tehran is modelled as `province = 'Tehran'`, `city = 'Tehran'` with one row
 * per municipal district (code 1..22). Keeping `province`/`city` on the row
 * avoids a separate City entity until the platform actually needs one.
 */
class District extends Model<InferAttributes<District>, InferCreationAttributes<District>> {
  declare id: CreationOptional<string>;
  declare province: string;
  declare city: string;
  declare code: number;
  declare name: string;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

District.init(
  {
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
      validate: {
        min: 0,
      },
    },
    name: {
      type: DataTypes.STRING(150),
      allowNull: false,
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
    tableName: 'District',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        name: 'districts_location_code_unique',
        unique: true,
        fields: ['province', 'city', 'code'],
      },
      {
        name: 'districts_location_idx',
        fields: ['province', 'city'],
      },
    ],
  },
);

export default District;

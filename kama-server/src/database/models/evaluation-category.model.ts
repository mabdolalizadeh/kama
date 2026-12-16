import {
  CreationOptional,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  Model,
} from 'sequelize';

import sequelize from '../../config/database.config.js';

/**
 * A weighted category of evaluation criteria (S3-BE-02).
 *
 * Category weights are percentages of the total evaluation score. The active
 * category weights are validated by the service so their sum never exceeds 100.
 */
class EvaluationCategory extends Model<
  InferAttributes<EvaluationCategory>,
  InferCreationAttributes<EvaluationCategory>
> {
  declare id: CreationOptional<string>;
  declare code: string;
  declare name: string;
  declare description: string | null;
  declare weight: number;
  declare isActive: CreationOptional<boolean>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

EvaluationCategory.init(
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    code: {
      type: DataTypes.STRING(80),
      allowNull: false,
      unique: true,
      validate: {
        is: /^[a-z0-9]+(?:[-_][a-z0-9]+)*$/,
      },
    },
    name: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    weight: {
      type: DataTypes.FLOAT,
      allowNull: false,
      validate: {
        min: 0.01,
        max: 100,
      },
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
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
    tableName: 'EvaluationCategory',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        name: 'evaluation_categories_active_idx',
        fields: ['is_active'],
      },
    ],
  },
);

export default EvaluationCategory;

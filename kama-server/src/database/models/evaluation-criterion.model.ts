import {
  CreationOptional,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  Model,
} from 'sequelize';

import sequelize from '../../config/database.config.js';

export enum EvaluationCriterionDataType {
  NUMERIC = 'numeric',
  BOOLEAN = 'boolean',
}

/**
 * A versioned evaluation criterion (S3-BE-02).
 *
 * Rows are immutable score definitions. Editing a criterion creates a new row
 * with the next `version` for the same `code` and deactivates older versions.
 * Evaluations store snapshots, so historical scores remain tied to the exact
 * criterion definition they were submitted against.
 */
class EvaluationCriterion extends Model<
  InferAttributes<EvaluationCriterion>,
  InferCreationAttributes<EvaluationCriterion>
> {
  declare id: CreationOptional<string>;
  declare categoryId: string;
  declare code: string;
  declare name: string;
  declare description: string | null;
  declare dataType: EvaluationCriterionDataType;
  declare minScore: number;
  declare maxScore: number;
  declare weight: number;
  declare version: CreationOptional<number>;
  declare isActive: CreationOptional<boolean>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

EvaluationCriterion.init(
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    categoryId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'EvaluationCategory',
        key: 'id',
      },
      onDelete: 'RESTRICT',
      onUpdate: 'CASCADE',
    },
    code: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        is: /^[a-z0-9]+(?:[-_.][a-z0-9]+)*$/,
      },
    },
    name: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    dataType: {
      type: DataTypes.ENUM(...Object.values(EvaluationCriterionDataType)),
      allowNull: false,
    },
    minScore: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    maxScore: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    weight: {
      type: DataTypes.FLOAT,
      allowNull: false,
      validate: {
        min: 0.01,
        max: 100,
      },
    },
    version: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
      validate: {
        min: 1,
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
    tableName: 'EvaluationCriterion',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        name: 'evaluation_criteria_code_version_unique',
        unique: true,
        fields: ['code', 'version'],
      },
      {
        name: 'evaluation_criteria_code_idx',
        fields: ['code'],
      },
      {
        name: 'evaluation_criteria_category_id_idx',
        fields: ['category_id'],
      },
      {
        name: 'evaluation_criteria_active_idx',
        fields: ['is_active'],
      },
    ],
  },
);

export default EvaluationCriterion;

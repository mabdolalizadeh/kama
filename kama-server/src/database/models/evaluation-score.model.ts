import {
  CreationOptional,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  Model,
} from 'sequelize';

import sequelize from '../../config/database.config.js';

/**
 * A criterion score inside a school evaluation (S3-BE-03).
 *
 * Criterion/category metadata is copied from the evaluation snapshot so score
 * rows remain self-describing even if criteria are later re-versioned.
 */
class EvaluationScore extends Model<
  InferAttributes<EvaluationScore>,
  InferCreationAttributes<EvaluationScore>
> {
  declare id: CreationOptional<string>;
  declare evaluationId: string;
  declare criterionId: string;
  declare criterionCode: string;
  declare criterionName: string;
  declare criterionVersion: number;
  declare categoryId: string;
  declare categoryCode: string;
  declare categoryName: string;
  declare categoryWeight: number;
  declare dataType: string;
  declare minScore: number;
  declare maxScore: number;
  declare weight: number;
  declare score: number | null;
  declare comment: string | null;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

EvaluationScore.init(
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    evaluationId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'SchoolEvaluation',
        key: 'id',
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    },
    criterionId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'EvaluationCriterion',
        key: 'id',
      },
      onDelete: 'RESTRICT',
      onUpdate: 'CASCADE',
    },
    criterionCode: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    criterionName: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    criterionVersion: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    categoryId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    categoryCode: {
      type: DataTypes.STRING(80),
      allowNull: false,
    },
    categoryName: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    categoryWeight: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    dataType: {
      type: DataTypes.STRING(30),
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
    },
    score: {
      type: DataTypes.FLOAT,
      allowNull: true,
    },
    comment: {
      type: DataTypes.STRING(1000),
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
    tableName: 'EvaluationScore',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        name: 'evaluation_scores_evaluation_criterion_unique',
        unique: true,
        fields: ['evaluation_id', 'criterion_id'],
      },
      {
        name: 'evaluation_scores_evaluation_id_idx',
        fields: ['evaluation_id'],
      },
      {
        name: 'evaluation_scores_criterion_id_idx',
        fields: ['criterion_id'],
      },
    ],
  },
);

export default EvaluationScore;

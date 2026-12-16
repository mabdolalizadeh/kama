import {
  CreationOptional,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  Model,
} from 'sequelize';

import sequelize from '../../config/database.config.js';

export enum SchoolEvaluationStatus {
  DRAFT = 'draft',
  SUBMITTED = 'submitted',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

export interface CriterionSnapshot {
  criterionId: string;
  criterionCode: string;
  criterionName: string;
  criterionVersion: number;
  categoryId: string;
  categoryCode: string;
  categoryName: string;
  categoryWeight: number;
  dataType: string;
  minScore: number;
  maxScore: number;
  weight: number;
}

/**
 * An expert evaluation of a school (S3-BE-03).
 *
 * `criteriaSnapshot` is a fixed copy of the active criteria definitions at
 * creation time. All later scoring and ranking reads use this snapshot, so
 * changing or versioning criteria never alters historical evaluations.
 */
class SchoolEvaluation extends Model<
  InferAttributes<SchoolEvaluation>,
  InferCreationAttributes<SchoolEvaluation>
> {
  declare id: CreationOptional<string>;
  declare schoolId: string;
  declare evaluatorId: string;
  declare criteriaVersion: number;
  declare criteriaSnapshot: CriterionSnapshot[];
  declare status: CreationOptional<SchoolEvaluationStatus>;
  declare notes: string | null;
  declare totalScore: number | null;
  declare submittedAt: Date | null;
  declare reviewedAt: Date | null;
  declare reviewedBy: string | null;
  declare reviewNotes: string | null;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

SchoolEvaluation.init(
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
      onDelete: 'RESTRICT',
      onUpdate: 'CASCADE',
    },
    evaluatorId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
      onDelete: 'RESTRICT',
      onUpdate: 'CASCADE',
    },
    criteriaVersion: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 1,
      },
    },
    criteriaSnapshot: {
      type: DataTypes.JSONB,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM(...Object.values(SchoolEvaluationStatus)),
      allowNull: false,
      defaultValue: SchoolEvaluationStatus.DRAFT,
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    totalScore: {
      type: DataTypes.FLOAT,
      allowNull: true,
    },
    submittedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    reviewedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    reviewedBy: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id',
      },
      onDelete: 'RESTRICT',
      onUpdate: 'CASCADE',
    },
    reviewNotes: {
      type: DataTypes.TEXT,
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
    tableName: 'SchoolEvaluation',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        name: 'school_evaluations_school_id_idx',
        fields: ['school_id'],
      },
      {
        name: 'school_evaluations_evaluator_id_idx',
        fields: ['evaluator_id'],
      },
      {
        name: 'school_evaluations_status_idx',
        fields: ['status'],
      },
    ],
  },
);

export default SchoolEvaluation;

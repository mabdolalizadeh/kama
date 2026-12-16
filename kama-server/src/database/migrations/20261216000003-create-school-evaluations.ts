import { DataTypes } from 'sequelize';
import type { QueryInterface } from 'sequelize';
import type { MigrationParams } from 'umzug';

import { addCheckConstraints, dropEnumTypes, timestamps } from '../migration-helpers.js';

const EVALUATION_STATUSES = ['draft', 'submitted', 'approved', 'rejected'] as const;

/**
 * Expert school evaluations and criterion scores (S3-BE-03).
 *
 * `criteria_snapshot` fixes the criteria definitions used by the evaluation.
 * Later criteria edits only create new versions, so historical evaluations and
 * rankings remain tied to their original definitions.
 */
export const up = async ({ context }: MigrationParams<QueryInterface>): Promise<void> => {
  await context.createTable('SchoolEvaluation', {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    school_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'School',
        key: 'id',
      },
      onDelete: 'RESTRICT',
      onUpdate: 'CASCADE',
    },
    evaluator_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
      onDelete: 'RESTRICT',
      onUpdate: 'CASCADE',
    },
    criteria_version: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    criteria_snapshot: {
      type: DataTypes.JSONB,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM(...EVALUATION_STATUSES),
      allowNull: false,
      defaultValue: 'draft',
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    total_score: {
      type: DataTypes.FLOAT,
      allowNull: true,
    },
    submitted_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    reviewed_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    reviewed_by: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id',
      },
      onDelete: 'RESTRICT',
      onUpdate: 'CASCADE',
    },
    review_notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    ...timestamps(),
  });

  await context.addIndex('SchoolEvaluation', ['school_id'], {
    name: 'school_evaluations_school_id_idx',
  });
  await context.addIndex('SchoolEvaluation', ['evaluator_id'], {
    name: 'school_evaluations_evaluator_id_idx',
  });
  await context.addIndex('SchoolEvaluation', ['status'], {
    name: 'school_evaluations_status_idx',
  });

  await addCheckConstraints(context, 'SchoolEvaluation', {
    school_evaluations_criteria_version_positive: '"criteria_version" >= 1',
    school_evaluations_total_score_range:
      '"total_score" IS NULL OR ("total_score" >= 0 AND "total_score" <= 100)',
  });

  await context.createTable('EvaluationScore', {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    evaluation_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'SchoolEvaluation',
        key: 'id',
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    },
    criterion_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'EvaluationCriterion',
        key: 'id',
      },
      onDelete: 'RESTRICT',
      onUpdate: 'CASCADE',
    },
    criterion_code: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    criterion_name: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    criterion_version: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    category_id: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    category_code: {
      type: DataTypes.STRING(80),
      allowNull: false,
    },
    category_name: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    category_weight: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    data_type: {
      type: DataTypes.STRING(30),
      allowNull: false,
    },
    min_score: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    max_score: {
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
    ...timestamps(),
  });

  await context.addIndex('EvaluationScore', ['evaluation_id', 'criterion_id'], {
    name: 'evaluation_scores_evaluation_criterion_unique',
    unique: true,
  });
  await context.addIndex('EvaluationScore', ['evaluation_id'], {
    name: 'evaluation_scores_evaluation_id_idx',
  });
  await context.addIndex('EvaluationScore', ['criterion_id'], {
    name: 'evaluation_scores_criterion_id_idx',
  });

  await addCheckConstraints(context, 'EvaluationScore', {
    evaluation_scores_score_range:
      '"score" IS NULL OR ("score" >= "min_score" AND "score" <= "max_score")',
    evaluation_scores_weight_range: '"weight" > 0 AND "weight" <= 100',
    evaluation_scores_category_weight_range: '"category_weight" > 0 AND "category_weight" <= 100',
  });
};

export const down = async ({ context }: MigrationParams<QueryInterface>): Promise<void> => {
  await context.dropTable('EvaluationScore');
  await context.dropTable('SchoolEvaluation');
  await dropEnumTypes(context, ['enum_SchoolEvaluation_status']);
};

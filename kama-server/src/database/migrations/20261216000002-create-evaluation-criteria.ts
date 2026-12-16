import { DataTypes } from 'sequelize';
import type { QueryInterface } from 'sequelize';
import type { MigrationParams } from 'umzug';

import { addCheckConstraints, dropEnumTypes, timestamps } from '../migration-helpers.js';

const DATA_TYPES = ['numeric', 'boolean'] as const;

/**
 * Versioned, categorized evaluation criteria (S3-BE-02).
 *
 * Criteria are soft-versioned: edits create a new row with the next version for
 * the same code and deactivate the old row, so historical evaluations keep
 * referencing the exact criterion version they were scored against.
 */
export const up = async ({ context }: MigrationParams<QueryInterface>): Promise<void> => {
  await context.createTable('EvaluationCategory', {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    code: {
      type: DataTypes.STRING(80),
      allowNull: false,
      unique: true,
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
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    ...timestamps(),
  });

  await context.addIndex('EvaluationCategory', ['is_active'], {
    name: 'evaluation_categories_active_idx',
  });

  await addCheckConstraints(context, 'EvaluationCategory', {
    evaluation_categories_weight_range: '"weight" > 0 AND "weight" <= 100',
  });

  await context.createTable('EvaluationCriterion', {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    category_id: {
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
    },
    name: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    data_type: {
      type: DataTypes.ENUM(...DATA_TYPES),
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
    version: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    ...timestamps(),
  });

  await context.addIndex('EvaluationCriterion', ['code', 'version'], {
    name: 'evaluation_criteria_code_version_unique',
    unique: true,
  });
  await context.addIndex('EvaluationCriterion', ['code'], {
    name: 'evaluation_criteria_code_idx',
  });
  await context.addIndex('EvaluationCriterion', ['category_id'], {
    name: 'evaluation_criteria_category_id_idx',
  });
  await context.addIndex('EvaluationCriterion', ['is_active'], {
    name: 'evaluation_criteria_active_idx',
  });

  await addCheckConstraints(context, 'EvaluationCriterion', {
    evaluation_criteria_weight_range: '"weight" > 0 AND "weight" <= 100',
    evaluation_criteria_score_range: '"min_score" < "max_score"',
    evaluation_criteria_version_positive: '"version" >= 1',
  });
};

export const down = async ({ context }: MigrationParams<QueryInterface>): Promise<void> => {
  await context.dropTable('EvaluationCriterion');
  await context.dropTable('EvaluationCategory');
  await dropEnumTypes(context, ['enum_EvaluationCriterion_data_type']);
};

import { DataTypes } from 'sequelize';
import type { QueryInterface } from 'sequelize';
import type { MigrationParams } from 'umzug';

import { addCheckConstraints, dropEnumTypes, timestamps } from '../migration-helpers.js';

const REVIEW_STATUSES = ['pending', 'approved', 'rejected'] as const;

/**
 * User-submitted school reviews and moderation state (S3-BE-04).
 *
 * Reviews are soft-deleted via `deleted_at`. A partial unique index enforces
 * the duplicate-review policy: one active review per user and school.
 */
export const up = async ({ context }: MigrationParams<QueryInterface>): Promise<void> => {
  await context.createTable('SchoolReview', {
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
    user_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
      onDelete: 'RESTRICT',
      onUpdate: 'CASCADE',
    },
    rating: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    title: {
      type: DataTypes.STRING(150),
      allowNull: true,
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM(...REVIEW_STATUSES),
      allowNull: false,
      defaultValue: 'pending',
    },
    rejection_reason: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    moderated_by: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id',
      },
      onDelete: 'RESTRICT',
      onUpdate: 'CASCADE',
    },
    moderated_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    ...timestamps({ paranoid: true }),
  });

  await context.addIndex('SchoolReview', ['school_id', 'status'], {
    name: 'school_reviews_school_status_idx',
  });
  await context.addIndex('SchoolReview', ['user_id'], {
    name: 'school_reviews_user_id_idx',
  });
  await context.addIndex('SchoolReview', ['school_id', 'user_id'], {
    name: 'school_reviews_school_user_active_unique',
    unique: true,
    where: { deleted_at: null },
  });

  await addCheckConstraints(context, 'SchoolReview', {
    school_reviews_rating_range: '"rating" >= 1 AND "rating" <= 5',
  });
};

export const down = async ({ context }: MigrationParams<QueryInterface>): Promise<void> => {
  await context.dropTable('SchoolReview');
  await dropEnumTypes(context, ['enum_SchoolReview_status']);
};

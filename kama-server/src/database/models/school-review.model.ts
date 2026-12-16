import {
  CreationOptional,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  Model,
} from 'sequelize';

import sequelize from '../../config/database.config.js';

export enum SchoolReviewStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

/**
 * A user-submitted school review (S3-BE-04).
 *
 * Reviews are soft-deleted by their owner, and only approved non-deleted rows
 * are exposed publicly. Each user may have at most one active review per school
 * (enforced by a partial unique index on school_id/user_id where deleted_at is
 * null and by the service transaction).
 */
class SchoolReview extends Model<InferAttributes<SchoolReview>, InferCreationAttributes<SchoolReview>> {
  declare id: CreationOptional<string>;
  declare schoolId: string;
  declare userId: string;
  declare rating: number;
  declare title: string | null;
  declare content: string;
  declare status: CreationOptional<SchoolReviewStatus>;
  declare rejectionReason: string | null;
  declare moderatedBy: string | null;
  declare moderatedAt: Date | null;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
  declare deletedAt: Date | null;
}

SchoolReview.init(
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
    userId: {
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
      validate: {
        min: 1,
        max: 5,
      },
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
      type: DataTypes.ENUM(...Object.values(SchoolReviewStatus)),
      allowNull: false,
      defaultValue: SchoolReviewStatus.PENDING,
    },
    rejectionReason: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    moderatedBy: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id',
      },
      onDelete: 'RESTRICT',
      onUpdate: 'CASCADE',
    },
    moderatedAt: {
      type: DataTypes.DATE,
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
    deletedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'SchoolReview',
    timestamps: true,
    paranoid: true,
    underscored: true,
    indexes: [
      {
        name: 'school_reviews_school_status_idx',
        fields: ['school_id', 'status'],
      },
      {
        name: 'school_reviews_user_id_idx',
        fields: ['user_id'],
      },
      {
        name: 'school_reviews_school_user_active_unique',
        unique: true,
        fields: ['school_id', 'user_id'],
        where: { deleted_at: null },
      },
    ],
  },
);

export default SchoolReview;

import {
  CreationOptional,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  Model,
} from 'sequelize';

import sequelize from '../../config/database.config.js';

export enum SchoolClaimDecisionType {
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

/**
 * Append-only decision history for a school ownership claim (S3-BE-01).
 * Every approval/rejection is stored as a separate row so the audit trail is
 * preserved even if later workflow states are added.
 */
class SchoolClaimDecision extends Model<
  InferAttributes<SchoolClaimDecision>,
  InferCreationAttributes<SchoolClaimDecision>
> {
  declare id: CreationOptional<string>;
  declare claimId: string;
  declare actorId: string;
  declare decision: SchoolClaimDecisionType;
  declare reason: string | null;
  declare createdAt: CreationOptional<Date>;
}

SchoolClaimDecision.init(
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    claimId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'SchoolClaim',
        key: 'id',
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    },
    actorId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
      onDelete: 'RESTRICT',
      onUpdate: 'CASCADE',
    },
    decision: {
      type: DataTypes.ENUM(...Object.values(SchoolClaimDecisionType)),
      allowNull: false,
    },
    reason: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
  },
  {
    sequelize,
    tableName: 'SchoolClaimDecision',
    timestamps: true,
    updatedAt: false,
    underscored: true,
    indexes: [
      {
        name: 'school_claim_decisions_claim_id_idx',
        fields: ['claim_id'],
      },
    ],
  },
);

export default SchoolClaimDecision;

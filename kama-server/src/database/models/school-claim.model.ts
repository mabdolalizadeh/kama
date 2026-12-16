import {
  CreationOptional,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  Model,
} from 'sequelize';

import sequelize from '../../config/database.config.js';

export enum SchoolClaimStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

export interface SupportingDocument {
  type: string;
  reference: string;
  description?: string;
}

/**
 * A user's request to claim ownership of a school (S3-BE-01).
 *
 * Identity fields and supporting documents are sensitive. They are never
 * returned by public APIs or written to logs; only the claimant and authorized
 * administrators can read them through the dedicated serializers.
 */
class SchoolClaim extends Model<InferAttributes<SchoolClaim>, InferCreationAttributes<SchoolClaim>> {
  declare id: CreationOptional<string>;
  declare schoolId: string;
  declare claimantId: string;
  declare fullName: string;
  declare nationalId: string;
  declare contactEmail: string | null;
  declare contactPhone: string | null;
  declare roleAtSchool: string;
  declare statement: string | null;
  declare supportingDocuments: SupportingDocument[];
  declare status: CreationOptional<SchoolClaimStatus>;
  declare reviewedBy: string | null;
  declare reviewedAt: Date | null;
  declare decisionReason: string | null;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

SchoolClaim.init(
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
    claimantId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
      onDelete: 'RESTRICT',
      onUpdate: 'CASCADE',
    },
    fullName: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    nationalId: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    contactEmail: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    contactPhone: {
      type: DataTypes.STRING(30),
      allowNull: true,
    },
    roleAtSchool: {
      type: DataTypes.STRING(120),
      allowNull: false,
    },
    statement: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    supportingDocuments: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
    },
    status: {
      type: DataTypes.ENUM(...Object.values(SchoolClaimStatus)),
      allowNull: false,
      defaultValue: SchoolClaimStatus.PENDING,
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
    reviewedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    decisionReason: {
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
    tableName: 'SchoolClaim',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        name: 'school_claims_school_id_idx',
        fields: ['school_id'],
      },
      {
        name: 'school_claims_claimant_id_idx',
        fields: ['claimant_id'],
      },
      {
        name: 'school_claims_status_idx',
        fields: ['status'],
      },
    ],
  },
);

export default SchoolClaim;

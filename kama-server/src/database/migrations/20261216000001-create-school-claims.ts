import { DataTypes, Op } from 'sequelize';
import type { QueryInterface } from 'sequelize';
import type { MigrationParams } from 'umzug';

import { dropEnumTypes, timestamps } from '../migration-helpers.js';

const CLAIM_STATUSES = ['pending', 'approved', 'rejected'] as const;
const DECISIONS = ['approved', 'rejected'] as const;

/**
 * School ownership claims and their decision history (S3-BE-01).
 *
 * A partial unique index allows at most one active (pending or approved) claim
 * per school at the database level, in addition to the transaction-level lock
 * in the service. Rejected claims remain stored as history.
 */
export const up = async ({ context }: MigrationParams<QueryInterface>): Promise<void> => {
  await context.createTable('SchoolClaim', {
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
    claimant_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
      onDelete: 'RESTRICT',
      onUpdate: 'CASCADE',
    },
    full_name: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    national_id: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    contact_email: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    contact_phone: {
      type: DataTypes.STRING(30),
      allowNull: true,
    },
    role_at_school: {
      type: DataTypes.STRING(120),
      allowNull: false,
    },
    statement: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    supporting_documents: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
    },
    status: {
      type: DataTypes.ENUM(...CLAIM_STATUSES),
      allowNull: false,
      defaultValue: 'pending',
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
    reviewed_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    decision_reason: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    ...timestamps(),
  });

  await context.addIndex('SchoolClaim', ['school_id'], {
    name: 'school_claims_school_id_idx',
  });
  await context.addIndex('SchoolClaim', ['claimant_id'], {
    name: 'school_claims_claimant_id_idx',
  });
  await context.addIndex('SchoolClaim', ['status'], {
    name: 'school_claims_status_idx',
  });
  await context.addIndex('SchoolClaim', ['school_id'], {
    name: 'school_claims_active_school_unique',
    unique: true,
    where: { status: { [Op.in]: ['pending', 'approved'] } },
  });

  await context.createTable('SchoolClaimDecision', {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    claim_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'SchoolClaim',
        key: 'id',
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    },
    actor_id: {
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
      type: DataTypes.ENUM(...DECISIONS),
      allowNull: false,
    },
    reason: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
    },
  });

  await context.addIndex('SchoolClaimDecision', ['claim_id'], {
    name: 'school_claim_decisions_claim_id_idx',
  });
};

export const down = async ({ context }: MigrationParams<QueryInterface>): Promise<void> => {
  await context.dropTable('SchoolClaimDecision');
  await context.dropTable('SchoolClaim');
  await dropEnumTypes(context, [
    'enum_SchoolClaimDecision_decision',
    'enum_SchoolClaim_status',
  ]);
};

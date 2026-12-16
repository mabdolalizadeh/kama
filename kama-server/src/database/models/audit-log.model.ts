import {
  CreationOptional,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  Model,
} from 'sequelize';

import sequelize from '../../config/database.config.js';

const rejectAuditMutation = (): never => {
  throw new Error('Audit logs are append-only and cannot be modified or deleted');
};

/**
 * Append-only audit trail for sensitive workflows (S3-BE-06).
 *
 * Application code can only insert rows. Model hooks reject updates and
 * deletes, and no write/delete API endpoints exist. Metadata is sanitized by
 * `AuditService` before persistence so identity documents, credentials and
 * free-text sensitive data are never stored in logs.
 */
class AuditLog extends Model<InferAttributes<AuditLog>, InferCreationAttributes<AuditLog>> {
  declare id: CreationOptional<string>;
  declare actorId: string | null;
  declare actorRole: string | null;
  declare action: string;
  declare entityType: string;
  declare entityId: string | null;
  declare schoolId: string | null;
  declare metadata: Record<string, unknown> | null;
  declare createdAt: CreationOptional<Date>;
}

AuditLog.init(
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    actorId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    actorRole: {
      type: DataTypes.STRING(60),
      allowNull: true,
    },
    action: {
      type: DataTypes.STRING(120),
      allowNull: false,
    },
    entityType: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    entityId: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    schoolId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    metadata: {
      type: DataTypes.JSONB,
      allowNull: true,
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
  },
  {
    sequelize,
    tableName: 'AuditLog',
    timestamps: true,
    updatedAt: false,
    underscored: true,
    indexes: [
      {
        name: 'audit_logs_entity_idx',
        fields: ['entity_type', 'entity_id'],
      },
      {
        name: 'audit_logs_actor_id_idx',
        fields: ['actor_id'],
      },
      {
        name: 'audit_logs_school_id_idx',
        fields: ['school_id'],
      },
      {
        name: 'audit_logs_created_at_idx',
        fields: ['created_at'],
      },
    ],
  },
);

AuditLog.addHook('beforeUpdate', rejectAuditMutation);
AuditLog.addHook('beforeDestroy', rejectAuditMutation);
AuditLog.addHook('beforeBulkUpdate', rejectAuditMutation);
AuditLog.addHook('beforeBulkDestroy', rejectAuditMutation);

export default AuditLog;

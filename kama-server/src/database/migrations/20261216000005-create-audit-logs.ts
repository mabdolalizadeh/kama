import { DataTypes } from 'sequelize';
import type { QueryInterface } from 'sequelize';
import type { MigrationParams } from 'umzug';

/**
 * Append-only audit history (S3-BE-06).
 *
 * Actor and school IDs are intentionally stored without cascading foreign keys
 * so audit records can never be deleted or altered by parent record cleanup.
 * Only `created_at` exists; logs are immutable once written.
 */
export const up = async ({ context }: MigrationParams<QueryInterface>): Promise<void> => {
  await context.createTable('AuditLog', {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    actor_id: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    actor_role: {
      type: DataTypes.STRING(60),
      allowNull: true,
    },
    action: {
      type: DataTypes.STRING(120),
      allowNull: false,
    },
    entity_type: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    entity_id: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    school_id: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    metadata: {
      type: DataTypes.JSONB,
      allowNull: true,
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
    },
  });

  await context.addIndex('AuditLog', ['entity_type', 'entity_id'], {
    name: 'audit_logs_entity_idx',
  });
  await context.addIndex('AuditLog', ['actor_id'], {
    name: 'audit_logs_actor_id_idx',
  });
  await context.addIndex('AuditLog', ['school_id'], {
    name: 'audit_logs_school_id_idx',
  });
  await context.addIndex('AuditLog', ['created_at'], {
    name: 'audit_logs_created_at_idx',
  });
};

export const down = async ({ context }: MigrationParams<QueryInterface>): Promise<void> => {
  await context.dropTable('AuditLog');
};

import { randomUUID } from 'node:crypto';
import type { QueryInterface } from 'sequelize';

const roles = [
  { name: 'user', description: 'Default authenticated user' },
  { name: 'admin', description: 'System administrator' },
  { name: 'school_admin', description: 'School manager' },
];

const permissions = [
  ['schools.read', 'View school information'],
  ['schools.create', 'Create school records'],
  ['schools.update', 'Update school records'],
  ['schools.publish', 'Publish school records'],
  ['users.read', 'View user accounts'],
  ['users.update', 'Update user accounts'],
  ['users.manage_roles', 'Assign or revoke user roles'],
  ['reviews.moderate', 'Moderate reviews'],
  ['claims.review', 'Review school claims'],
] as const;

interface RoleRow {
  id: string;
  name: string;
}

interface PermissionRow {
  id: string;
  key: string;
}

export async function up(queryInterface: QueryInterface): Promise<void> {
  const now = new Date();
  for (const role of roles) {
    await queryInterface.sequelize.query(
      `INSERT INTO roles (id, name, description, created_at, updated_at)
       VALUES (:id, :name, :description, :created_at, :updated_at)
       ON CONFLICT (name) DO NOTHING`,
      {
        replacements: {
          id: randomUUID(),
          ...role,
          created_at: now,
          updated_at: now,
        },
      },
    );
  }

  for (const [key, description] of permissions) {
    await queryInterface.sequelize.query(
      `INSERT INTO permissions (id, key, description, created_at, updated_at)
       VALUES (:id, :key, :description, :created_at, :updated_at)
       ON CONFLICT (key) DO NOTHING`,
      {
        replacements: { id: randomUUID(), key, description, created_at: now, updated_at: now },
      },
    );
  }

  const [roleRowsUnknown] = await queryInterface.sequelize.query(
    `SELECT id, name FROM roles WHERE name IN ('user', 'admin', 'school_admin')`,
  );
  const [permissionRowsUnknown] = await queryInterface.sequelize.query(
    `SELECT id, key FROM permissions WHERE key IN (${permissions.map(([key]) => `'${key}'`).join(', ')})`,
  );
  const roleRows = roleRowsUnknown as RoleRow[];
  const permissionRows = permissionRowsUnknown as PermissionRow[];
  const roleIds = new Map(roleRows.map(({ id, name }) => [name, id]));
  const permissionIds = new Map(permissionRows.map(({ id, key }) => [key, id]));
  const assignments: Record<string, readonly string[]> = {
    admin: permissions.map(([key]) => key),
    school_admin: ['schools.read', 'schools.update', 'schools.publish'],
    user: ['schools.read'],
  };

  for (const [roleName, permissionKeys] of Object.entries(assignments)) {
    const roleId = roleIds.get(roleName);
    for (const key of permissionKeys) {
      const permissionId = permissionIds.get(key);
      if (!roleId || !permissionId) throw new Error(`Seed data missing for ${roleName}:${key}`);

      await queryInterface.sequelize.query(
        `INSERT INTO role_permissions (role_id, permission_id, created_at, updated_at)
         VALUES (:role_id, :permission_id, :created_at, :updated_at)
         ON CONFLICT (role_id, permission_id) DO NOTHING`,
        {
          replacements: {
            role_id: roleId,
            permission_id: permissionId,
            created_at: now,
            updated_at: now,
          },
        },
      );
    }
  }
}

export async function down(queryInterface: QueryInterface): Promise<void> {
  await queryInterface.sequelize.query(
    `DELETE FROM role_permissions WHERE role_id IN (SELECT id FROM roles WHERE name IN ('user', 'admin', 'school_admin'))`,
  );
  await queryInterface.bulkDelete('permissions', { key: permissions.map(([key]) => key) });
  await queryInterface.bulkDelete('roles', { name: roles.map(({ name }) => name) });
}

import { DataTypes } from 'sequelize';
import type { QueryInterface } from 'sequelize';
import type { MigrationParams } from 'umzug';

/**
 * Publication timestamps for the school publish/archive workflow (S2-BE-05).
 *
 * `published_at` is set the first time a school becomes publicly visible and
 * `archived_at` records when it was taken down. Both are nullable so drafts
 * keep no misleading timestamps.
 */
export const up = async ({ context }: MigrationParams<QueryInterface>): Promise<void> => {
  await context.addColumn('School', 'published_at', {
    type: DataTypes.DATE,
    allowNull: true,
  });

  await context.addColumn('School', 'archived_at', {
    type: DataTypes.DATE,
    allowNull: true,
  });
};

export const down = async ({ context }: MigrationParams<QueryInterface>): Promise<void> => {
  await context.removeColumn('School', 'archived_at');
  await context.removeColumn('School', 'published_at');
};

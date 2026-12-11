import sequelize from '../config/database.config.js';
import { createMigrator, createSeeder } from './migrator.js';

/**
 * CLI for migrations and seeders.
 * Usage: `tsx src/database/migrate.ts <command>`.
 *
 * Commands:
 *   up          apply all pending migrations
 *   down        revert the most recent migration
 *   down:all    revert every applied migration
 *   status      show applied and pending migrations
 *   seed        run all pending seeders
 *   seed:undo   revert the most recent seeder
 */

const COMMANDS = ['up', 'down', 'down:all', 'status', 'seed', 'seed:undo'] as const;

type Command = (typeof COMMANDS)[number];

const isCommand = (value: string): value is Command =>
  (COMMANDS as readonly string[]).includes(value);

const run = async (): Promise<void> => {
  const command = process.argv[2] ?? 'up';

  if (!isCommand(command)) {
    throw new Error(`Unknown command "${command}". Expected one of: ${COMMANDS.join(', ')}`);
  }

  if (command === 'seed' || command === 'seed:undo') {
    const seeder = await createSeeder();
    const seeded = command === 'seed' ? await seeder.up() : await seeder.down();
    console.log(`${command === 'seed' ? 'Applied' : 'Reverted'} ${seeded.length} seeder(s).`);
    return;
  }

  const migrator = await createMigrator();

  switch (command) {
    case 'up': {
      const applied = await migrator.up();
      console.log(`Applied ${applied.length} migration(s).`);
      break;
    }
    case 'down': {
      const reverted = await migrator.down();
      console.log(`Reverted ${reverted.length} migration(s).`);
      break;
    }
    case 'down:all': {
      const reverted = await migrator.down({ to: 0 });
      console.log(`Reverted ${reverted.length} migration(s).`);
      break;
    }
    case 'status': {
      const [executed, pending] = await Promise.all([migrator.executed(), migrator.pending()]);

      console.log(`Executed (${executed.length}):`);
      for (const migration of executed) {
        console.log(`  - ${migration.name}`);
      }

      console.log(`Pending (${pending.length}):`);
      for (const migration of pending) {
        console.log(`  - ${migration.name}`);
      }
      break;
    }
  }
};

run()
  .then(async () => {
    await sequelize.close();
  })
  .catch(async (error: unknown) => {
    console.error('Database command failed:', error);
    await sequelize.close().catch(() => undefined);
    process.exitCode = 1;
  });

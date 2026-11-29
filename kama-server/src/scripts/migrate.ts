import sequelize, {
  runMigrations,
  runSeeders,
  rollbackMigration,
} from '../config/database.config.js';

const command = process.argv[2] ?? 'up';

try {
  await sequelize.authenticate();
  if (command === 'up') await runMigrations();
  else if (command === 'seed') await runSeeders();
  else if (command === 'rollback') await rollbackMigration();
  else throw new Error(`Unknown migration command: ${command}`);
} catch (error) {
  console.error('Database command failed', error);
  process.exitCode = 1;
} finally {
  await sequelize.close();
}

import app from './app.js';
import { appConfig, env } from './config/env.js';
import sequelize, { runMigrations, runSeeders } from './config/database.config.js';
import { logger } from './utils/logger.js';

const start = async (): Promise<void> => {
  try {
    await sequelize.authenticate();
    await runMigrations();
    await runSeeders();

    const server = app.listen(appConfig.port, appConfig.host, () => {
      logger.info('server_listening', { host: appConfig.host, port: appConfig.port });
    });

    const shutdown = (signal: string) => {
      logger.info('server_shutdown_started', { signal });
      server.close((error) => {
        if (error) {
          logger.error('http_server_shutdown_failed', { error: error.message });
          process.exitCode = 1;
        }
        void sequelize.close().finally(() => process.exit());
      });
    };

    process.once('SIGINT', () => shutdown('SIGINT'));
    process.once('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    logger.error('server_startup_failed', {
      error: error instanceof Error ? { name: error.name, message: error.message } : String(error),
    });
    await sequelize.close().catch(() => undefined);
    process.exitCode = 1;
  }
};

if (env.NODE_ENV !== 'test') void start();

export { start };

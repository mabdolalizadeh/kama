import app from './app.js';
import { appConfig, env } from './config/env.js';
import sequelize, { runMigrations, runSeeders } from './config/database.config.js';

const start = async (): Promise<void> => {
  try {
    await sequelize.authenticate();
    await runMigrations();
    await runSeeders();

    const server = app.listen(appConfig.port, appConfig.host, () => {
      console.info(`API listening on http://${appConfig.host}:${appConfig.port}`);
    });

    const shutdown = (signal: string) => {
      console.info(`${signal} received; shutting down`);
      server.close((error) => {
        if (error) {
          console.error('HTTP server shutdown failed', error);
          process.exitCode = 1;
        }
        void sequelize.close().finally(() => process.exit());
      });
    };

    process.once('SIGINT', () => shutdown('SIGINT'));
    process.once('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error('Server startup failed', error);
    await sequelize.close().catch(() => undefined);
    process.exitCode = 1;
  }
};

if (env.NODE_ENV !== 'test') void start();

export { start };

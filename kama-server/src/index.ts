import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';

import { createApp } from './app.js';
import sequelize from './config/database.config.js';
import { appConfig } from './config/env.js';

export const startServer = async (): Promise<void> => {
  await sequelize.authenticate();

  const app = createApp();
  const server = createServer(app);

  server.listen(appConfig.port, appConfig.host, () => {
    console.log(
      `KAMA API listening on http://${appConfig.host}:${appConfig.port}${appConfig.apiPrefix}`,
    );
  });

  const shutdown = (signal: NodeJS.Signals): void => {
    console.log(`${signal} received, shutting down`);

    server.close(() => {
      void sequelize.close().finally(() => {
        process.exit(0);
      });
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
};

const isEntryPoint = process.argv[1] === fileURLToPath(import.meta.url);

if (isEntryPoint) {
  startServer().catch((error: unknown) => {
    console.error('Failed to start the server', error);
    process.exit(1);
  });
}

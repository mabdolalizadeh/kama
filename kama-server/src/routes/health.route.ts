import { Router } from 'express';
import sequelize from '../config/database.config.js';

export type DatabaseHealthCheck = () => Promise<void>;

export function createHealthRouter(
  checkDatabase: DatabaseHealthCheck = () => sequelize.authenticate(),
) {
  const router = Router();

  router.get('/health', async (_request, response) => {
    let database: 'healthy' | 'unavailable' = 'healthy';
    try {
      await checkDatabase();
    } catch {
      database = 'unavailable';
    }

    const healthy = database === 'healthy';
    response.status(healthy ? 200 : 503).json({
      success: healthy,
      data: {
        status: healthy ? 'healthy' : 'unhealthy',
        uptime: process.uptime(),
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV ?? 'development',
        db: database,
      },
      meta: null,
      error: healthy ? null : { code: 'database_unavailable', message: 'Database is unavailable' },
    });
  });

  return router;
}

export default createHealthRouter();

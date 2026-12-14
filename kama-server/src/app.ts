import compression from 'compression';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import path from 'node:path';
import swaggerUi from 'swagger-ui-express';

import { appConfig, authConfig, corsConfig, env, storageConfig, swaggerConfig } from './config/env.js';
import { swaggerDocument } from './config/swagger.js';
import { errorHandler, notFoundHandler } from './middlewares/error.middleware.js';
import authRoutes from './routes/auth.route.js';
import { apiRouter } from './routes/index.js';
import { createHealthRouter } from './routes/health.route.js';
import { logger } from './utils/logger.js';

export const createApp = (healthRouter = createHealthRouter()): Express => {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', env.TRUST_PROXY ? 1 : false);
  app.use(helmet());
  app.use(cors({ origin: corsConfig.allowedOrigins, credentials: true, methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'], allowedHeaders: ['Content-Type', 'Authorization'] }));
  app.use(compression());
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));
  app.use(cookieParser(authConfig.cookieSecret));
  app.use((request, response, next) => {
    const startedAt = Date.now();
    response.on('finish', () => logger.info('http_request', { method: request.method, path: request.path, status: response.statusCode, durationMs: Date.now() - startedAt, ip: request.ip }));
    next();
  });
  app.use(rateLimit({ windowMs: env.RATE_LIMIT_WINDOW_MS, limit: env.RATE_LIMIT_MAX_REQUESTS, standardHeaders: true, legacyHeaders: false }));
  app.use('/uploads', express.static(path.resolve(storageConfig.localDirectory)));
  if (swaggerConfig.enabled) {
    app.use(
      swaggerConfig.path,
      (_request: Request, response: Response, next: NextFunction) => {
        // Swagger UI ships inline scripts/styles; Helmet's CSP would block them.
        response.removeHeader('Content-Security-Policy');
        next();
      },
      swaggerUi.serve,
      swaggerUi.setup(swaggerDocument),
    );
  }
  app.use('/health', healthRouter);
  app.use(`${appConfig.apiPrefix}/v1`, healthRouter);
  app.use(appConfig.apiPrefix, authRoutes);
  app.use(appConfig.apiPrefix, apiRouter);
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
};

export const app = createApp();

export default app;

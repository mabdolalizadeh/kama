import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import type { Server } from 'node:http';
import app from './app.js';
import sequelize from './config/database.config.js';
import errorHandler from './middlewares/error-handler.middleware.js';
import { createHealthRouter } from './routes/health.route.js';
import { redactLogValue } from './utils/logger.js';

let server: Server;
let baseUrl: string;

before(async () => {
  server = app.listen(0);
  await new Promise<void>((resolve) => server.once('listening', resolve));
  const address = server.address();
  assert.ok(address && typeof address !== 'string');
  baseUrl = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  await new Promise<void>((resolve, reject) =>
    server.close((error) => (error ? reject(error) : resolve())),
  );
  await sequelize.close();
});

describe('health endpoint', () => {
  it('allows the local React development origin through CORS', async () => {
    const response = await fetch(`${baseUrl}/api/v1/health`, {
      headers: { Origin: 'http://localhost:5173' },
    });
    assert.equal(response.headers.get('access-control-allow-origin'), 'http://localhost:5173');
    assert.equal(response.headers.get('access-control-allow-credentials'), 'true');
  });

  it('returns service health, uptime, timestamp, environment, and database status', async () => {
    const response = await fetch(`${baseUrl}/api/v1/health`);
    const payload = (await response.json()) as { success: boolean; data: Record<string, unknown> };
    assert.ok(response.status === 200 || response.status === 503);
    assert.equal(payload.success, response.status === 200);
    assert.equal(payload.data.status, response.status === 200 ? 'healthy' : 'unhealthy');
    assert.equal(payload.data.db, response.status === 200 ? 'healthy' : 'unavailable');
    assert.equal(typeof payload.data.uptime, 'number');
    assert.ok(Number.isFinite(Date.parse(String(payload.data.timestamp))));
  });

  it('reports database failure with 503', async () => {
    const { default: express } = await import('express');
    const testApp = express().use(
      createHealthRouter(async () => {
        throw new Error('offline');
      }),
    );
    const testServer = testApp.listen(0);
    await new Promise<void>((resolve) => testServer.once('listening', resolve));
    const address = testServer.address();
    assert.ok(address && typeof address !== 'string');
    try {
      const response = await fetch(`http://127.0.0.1:${address.port}/health`);
      const payload = (await response.json()) as {
        success: boolean;
        data: { db: string; status: string };
      };
      assert.equal(response.status, 503);
      assert.equal(payload.success, false);
      assert.equal(payload.data.status, 'unhealthy');
      assert.equal(payload.data.db, 'unavailable');
    } finally {
      await new Promise<void>((resolve, reject) =>
        testServer.close((error) => (error ? reject(error) : resolve())),
      );
    }
  });
});

describe('API and error handling', () => {
  it('returns the standard versioned API 404 response', async () => {
    const response = await fetch(`${baseUrl}/api/v1/not-a-route`);
    const payload = (await response.json()) as { success: boolean; error: { code: string } };
    assert.equal(response.status, 404);
    assert.equal(payload.success, false);
    assert.equal(payload.error.code, 'not_found');
  });

  it('returns the standard error response for an unexpected route failure', async () => {
    const { default: express } = await import('express');
    const testApp = express();
    testApp.get('/fail', (_request, _response, next) => next(new Error('test failure')));
    testApp.use(errorHandler);
    const testServer = testApp.listen(0);
    await new Promise<void>((resolve) => testServer.once('listening', resolve));
    const address = testServer.address();
    assert.ok(address && typeof address !== 'string');
    try {
      const response = await fetch(`http://127.0.0.1:${address.port}/fail`);
      const payload = (await response.json()) as {
        success: boolean;
        error: { code: string; message: string };
      };
      assert.equal(response.status, 500);
      assert.equal(payload.success, false);
      assert.equal(payload.error.code, 'internal_server_error');
      assert.equal(payload.error.message, 'test failure');
    } finally {
      await new Promise<void>((resolve, reject) =>
        testServer.close((error) => (error ? reject(error) : resolve())),
      );
    }
  });

  it('redacts credentials from structured log context', () => {
    assert.deepEqual(
      redactLogValue({ password: 'secret', nested: { refreshToken: 'token', ok: true } }),
      {
        password: '[REDACTED]',
        nested: { refreshToken: '[REDACTED]', ok: true },
      },
    );
  });
});

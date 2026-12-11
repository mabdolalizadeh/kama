// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Server } from 'node:http';
import express from 'express';
import cors from 'cors';
import { createHealthRouter } from '../../../kama-server/src/routes/health.route.js';
import { api, fetchHealth } from './api';

let server: Server;
let baseUrl: string;

beforeAll(async () => {
  const app = express();
  app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
  app.use(
    '/api/v1',
    createHealthRouter(async () => undefined),
  );
  server = app.listen(0, '127.0.0.1');
  await new Promise<void>((resolve) => server.once('listening', resolve));
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Expected TCP server address');
  baseUrl = `http://127.0.0.1:${address.port}/api/v1`;
  api.defaults.baseURL = baseUrl;
});

afterAll(async () => {
  await new Promise<void>((resolve, reject) =>
    server.close((error) => (error ? reject(error) : resolve())),
  );
});

describe('API health client', () => {
  it('fetches and parses a health response from the backend', async () => {
    const result = await fetchHealth();
    expect(result.body.status).toBe('healthy');
  });
});

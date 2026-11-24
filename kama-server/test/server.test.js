'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const { handleRequest } = require('../src/index.js');

function makeResponse() {
  return {
    headers: {},
    writeHead(statusCode, headers) {
      this.statusCode = statusCode;
      this.headers = headers;
    },
    end(body) {
      this.body = body;
    },
  };
}

test('GET /health returns a healthy JSON response', async () => {
  const response = makeResponse();
  handleRequest({ url: '/health', method: 'GET' }, response);

  assert.equal(response.statusCode, 200);
  assert.deepEqual(JSON.parse(response.body), { status: 'ok' });
});

test('unknown routes return 404', async () => {
  const response = makeResponse();
  handleRequest({ url: '/missing', method: 'GET' }, response);

  assert.equal(response.statusCode, 404);
  assert.deepEqual(JSON.parse(response.body), { error: 'Not found' });
});

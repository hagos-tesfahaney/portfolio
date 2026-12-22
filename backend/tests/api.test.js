const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

process.env.NODE_ENV = 'test';
const app = require('../src/app');
const errorHandler = require('../src/middleware/errorHandler');

function requestJson(server, path, { method = 'GET', body = null, headers = {} } = {}) {
  return new Promise((resolve, reject) => {
    const address = server.address();
    const payload = body ? JSON.stringify(body) : null;

    const req = http.request(
      {
        hostname: '127.0.0.1',
        port: address.port,
        path,
        method,
        headers: {
          ...(payload
            ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) }
            : {}),
          ...headers,
        },
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => {
          data += chunk;
        });
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, body: JSON.parse(data) });
          } catch {
            resolve({ status: res.statusCode, body: data });
          }
        });
      }
    );

    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

function makeMockRes() {
  return {
    statusCode: 200,
    payload: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      this.payload = data;
      return this;
    },
  };
}

test('GET /health returns 200 and JSON payload with status field', async () => {
  const server = app.listen(0);
  try {
    const res = await requestJson(server, '/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.status, 'ok');
    assert.equal(res.body.database, 'skipped');
  } finally {
    await new Promise((r) => server.close(r));
  }
});

test('unknown route returns centralized 404 JSON response', async () => {
  const server = app.listen(0);
  try {
    const res = await requestJson(server, '/api/does-not-exist');
    assert.equal(res.status, 404);
    assert.equal(res.body.success, false);
  } finally {
    await new Promise((r) => server.close(r));
  }
});

test('protected route rejects unauthenticated requests with 401', async () => {
  const server = app.listen(0);
  try {
    const res = await requestJson(server, '/api/projects', {
      method: 'POST',
      body: { title: 'Test' },
    });
    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);
  } finally {
    await new Promise((r) => server.close(r));
  }
});

test('POST /api/contact validates payload before touching database', async () => {
  const server = app.listen(0);
  try {
    const res = await requestJson(server, '/api/contact', {
      method: 'POST',
      body: { name: 'A', email: 'bad', subject: 'x', message: 'short' },
    });
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.ok(Array.isArray(res.body.errors));
  } finally {
    await new Promise((r) => server.close(r));
  }
});

test('POST /api/auth/login validates email & password before touching database', async () => {
  const server = app.listen(0);
  try {
    const res = await requestJson(server, '/api/auth/login', {
      method: 'POST',
      body: { email: 'not-email', password: '123' },
    });
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
  } finally {
    await new Promise((r) => server.close(r));
  }
});

test('errorHandler maps MySQL and JWT error codes to actionable statuses', () => {
  const cases = [
    [{ code: 'ER_BAD_DB_ERROR', message: 'unknown db' }, 503],
    [{ code: 'ER_NO_SUCH_TABLE', message: 'no table' }, 503],
    [{ code: 'ER_ACCESS_DENIED_ERROR', message: 'denied' }, 503],
    [{ code: 'ER_DUP_ENTRY', message: 'dup' }, 409],
    [{ name: 'TokenExpiredError', message: 'expired' }, 401],
    [{ name: 'JsonWebTokenError', message: 'bad token' }, 401],
  ];

  for (const [err, expectedStatus] of cases) {
    const res = makeMockRes();
    errorHandler(err, {}, res, () => {});
    assert.equal(res.statusCode, expectedStatus);
    assert.equal(res.payload.success, false);
  }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { readdir } from 'node:fs/promises';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'backend-test-secret';
process.env.RAZORPAY_WEBHOOK_SECRET = 'webhook-test-secret';
const { default: app } = await import('../src/app.js');
const { default: pool } = await import('../src/config/database.js');
const { default: jwt } = await import('jsonwebtoken');
const { razorpayWebhook } = await import('../src/services/webhook.service.js');
const { checkSignature } = await import('../src/services/payment.service.js');

test('all backend modules load, including scheduler imports', async () => {
  for (const folder of ['services', 'controllers', 'routes', 'utils', 'middleware']) {
    for (const name of await readdir(new URL(`../src/${folder}/`, import.meta.url))) {
      if (name.endsWith('.js')) await import(`../src/${folder}/${name}`);
    }
  }
});

test('HTTP validation and authorization reject invalid requests', async () => {
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  const authorization = 'Bearer ' + jwt.sign({ sub: 1, role: 'admin' }, process.env.JWT_SECRET);
  try {
    const cases = [
      ['/api/health', {}, 200],
      ['/api/admin/dashboard', {}, 401],
      ['/api/auth/admin/login', { method: 'POST' }, 400],
      ['/api/auth/admin/register', { method: 'POST', headers: { authorization } }, 400],
      ['/api/admin/leads/searches/1', { method: 'PATCH', headers: { authorization } }, 400],
      ['/api/onboarding/testimonial/invalid', { method: 'POST' }, 400],
      ['/api/onboarding/requirements/invalid', { method: 'POST' }, 400],
      ['/api/payments/invalid', {}, 404],
      ['/api/integrations/gmail/callback?state=bad&code=bad', {}, 400],
      ['/api/health', { headers: { origin: 'https://untrusted.invalid' } }, 403],
      ['/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{bad' }, 400],
    ];
    for (const [path, options, expected] of cases) {
      const response = await fetch(base + path, options);
      assert.equal(response.status, expected, `${options.method || 'GET'} ${path}: ${await response.text()}`);
    }
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
});

test('signed webhook payloads reject null and arrays without crashing', async () => {
  for (const payload of ['null', '[]', '123']) {
    const body = Buffer.from(payload);
    const signature = createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET).update(body).digest('hex');
    assert.equal((await razorpayWebhook({ body, headers: { 'x-razorpay-signature': signature } })).status, 400);
  }
  assert.equal(checkSignature('value', 'bad', 'secret'), false);
});

test('scheduler releases its database connection even when unlocking fails', async () => {
  const { runSearch } = await import('../src/services/lead-search.service.js');
  const originalConnect = pool.connect;
  let released = false;
  pool.connect = async () => ({
    query: async sql => {
      if (sql.includes('pg_try_advisory_lock')) return { rows: [{ acquired: true }] };
      if (sql.includes('pg_advisory_unlock')) throw new Error('connection lost');
      return { rows: [] };
    },
    release: () => { released = true; },
  });
  try {
    await assert.rejects(runSearch(1), /connection lost/);
    assert.equal(released, true);
  } finally {
    pool.connect = originalConnect;
  }
});

test('auth service provides a working login handler', async () => {
  const { login } = await import('../src/services/auth.service.js');
  assert.equal((await login({})).status, 400);
});

test.after(async () => { await pool.end(); });

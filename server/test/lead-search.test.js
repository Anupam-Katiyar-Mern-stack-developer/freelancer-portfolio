import test from 'node:test';
import assert from 'node:assert/strict';
import { queryBusinesses, businessQuery } from '../src/services/overpass.service.js';
import { discoverBusinesses } from '../src/services/lead-provider.service.js';
import pool from '../src/config/database.js';

const bbox = [26.3, 26.62, 80.16, 80.48];

test('business provider falls back after HTTP errors and invalid responses', async () => {
  let calls = 0;
  const result = await queryBusinesses('query', async () => {
    calls++;
    if (calls === 1) return new Response('busy', { status: 429 });
    if (calls === 2) return new Response('<html>blocked</html>');
    return Response.json({ elements: [{ id: 1 }] });
  });
  assert.equal(calls, 3);
  assert.equal(result.elements[0].id, 1);
});

test('all provider failures produce a useful error rather than an empty list', async () => {
  await assert.rejects(queryBusinesses('query', async () => new Response('blocked', { status: 406 })), /providers unavailable.*HTTP 406/);
});

test('gym query covers alternative tags and validates cached location bounds', () => {
  const query = businessQuery(['leisure', 'fitness_centre'], bbox);
  assert.match(query, /sports_centre/);
  assert.match(query, /amenity.*gym/);
  assert.match(query, /26.3,80.16,26.62,80.48/);
  assert.throws(() => businessQuery(['amenity', 'restaurant'], [0, 50, 0, 60]), /Invalid location/);
});

test('screening reports why real businesses were excluded', async () => {
  const original = global.fetch;
  global.fetch = async () => Response.json({ elements: [{ type: 'node', id: 1, tags: { name: 'Fixture Gym' } }] });
  try {
    const search = { category: 'gyms', location: 'Kanpur', bbox, screening: true, useAI: false };
    const screened = await discoverBusinesses(search);
    assert.equal(screened.length, 0);
    assert.equal(screened.diagnostics.found, 1);
    assert.match(screened.diagnostics.warning, /Turn off screening/);
    const all = await discoverBusinesses({ ...search, screening: false });
    assert.equal(all.length, 1);
    assert.equal(all[0].name, 'Fixture Gym');
    assert.equal(all[0].email, '');
  } finally { global.fetch = original; }
});

test('AI notes failure does not discard discovered businesses', async () => {
  const original = global.fetch;
  const key = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_LEAD_MODEL;
  process.env.OPENAI_API_KEY = 'fixture';
  process.env.OPENAI_LEAD_MODEL = 'fixture';
  global.fetch = async url => String(url).includes('openai.com')
    ? new Response('unavailable', { status: 503 })
    : Response.json({ elements: [{ type: 'node', id: 2, tags: { name: 'Fixture Gym' } }] });
  try {
    const leads = await discoverBusinesses({ category: 'gym', location: 'Kanpur', bbox, screening: false, useAI: true });
    assert.equal(leads.length, 1);
    assert.match(leads.diagnostics.warning, /without AI notes/);
  } finally {
    global.fetch = original;
    if (key === undefined) delete process.env.OPENAI_API_KEY; else process.env.OPENAI_API_KEY = key;
    if (model === undefined) delete process.env.OPENAI_LEAD_MODEL; else process.env.OPENAI_LEAD_MODEL = model;
  }
});

test.after(async () => { await pool.end(); });

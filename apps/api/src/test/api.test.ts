import { test } from 'tap';
import Fastify from 'fastify';
import { buildApp } from '../src/server';

test('API endpoints', async (t) => {
  const app = await buildApp();

  // Test health endpoint
  const healthResponse = await app.inject({
    method: 'GET',
    url: '/health',
  });

  t.equal(healthResponse.statusCode, 200);
  t.same(JSON.parse(healthResponse.body), { status: 'ok' });

  // Test events endpoint
  const eventsResponse = await app.inject({
    method: 'GET',
    url: '/events',
  });

  t.equal(eventsResponse.statusCode, 200);
  const events = JSON.parse(eventsResponse.body);
  t.ok(Array.isArray(events));

  // Test seed endpoint
  const seedResponse = await app.inject({
    method: 'POST',
    url: '/seed',
  });

  t.equal(seedResponse.statusCode, 200);
  const seedData = JSON.parse(seedResponse.body);
  t.ok(seedData.message);
  t.ok(seedData.eventsCreated > 0);

  await app.close();
});






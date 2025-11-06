import { test } from 'tap';
import Fastify from 'fastify';
import { buildApp } from '../src/server';

test('Concurrent Bookings', async (t) => {
  const app = await buildApp();

  // Seed database first
  await app.inject({
    method: 'POST',
    url: '/seed',
  });

  // Create a test event with only 1 ticket
  const createEventResponse = await app.inject({
    method: 'POST',
    url: '/events',
    payload: {
      name: 'Test Event',
      description: 'Test event for concurrency testing',
      venue: 'Test Venue',
      eventDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // Tomorrow
      totalTickets: 1,
      basePrice: 100,
      priceFloor: 50,
      priceCeiling: 200,
      pricingRules: {
        timeBased: { enabled: false, weight: 0, rules: [] },
        demandBased: { enabled: false, weight: 0, threshold: 0, multiplier: 0, timeWindow: 0 },
        inventoryBased: { enabled: false, weight: 0, threshold: 0, multiplier: 0 },
      },
    },
  });

  const event = JSON.parse(createEventResponse.body);

  // Create two simultaneous booking requests for the last ticket
  const booking1Promise = app.inject({
    method: 'POST',
    url: '/bookings',
    payload: {
      eventId: event.id,
      userEmail: 'user1@example.com',
      quantity: 1,
    },
  });

  const booking2Promise = app.inject({
    method: 'POST',
    url: '/bookings',
    payload: {
      eventId: event.id,
      userEmail: 'user2@example.com',
      quantity: 1,
    },
  });

  // Execute both bookings simultaneously
  const [result1, result2] = await Promise.allSettled([booking1Promise, booking2Promise]);

  // Assert: Exactly 1 should succeed, 1 should fail
  const successCount = [result1, result2].filter(result => 
    result.status === 'fulfilled' && result.value.statusCode === 200
  ).length;
  
  const failureCount = [result1, result2].filter(result => 
    result.status === 'fulfilled' && result.value.statusCode !== 200
  ).length;

  t.equal(successCount, 1, 'Exactly one booking should succeed');
  t.equal(failureCount, 1, 'Exactly one booking should fail');

  // Verify that the failed booking has the correct error message
  const failedResult = [result1, result2].find(result => 
    result.status === 'fulfilled' && result.value.statusCode !== 200
  );
  
  if (failedResult && failedResult.status === 'fulfilled') {
    const errorBody = JSON.parse(failedResult.value.body);
    t.ok(errorBody.message.includes('tickets available'), 'Error message should mention ticket availability');
  }

  await app.close();
});






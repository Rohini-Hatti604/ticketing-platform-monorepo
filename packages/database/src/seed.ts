import { db, events, NewEvent } from './index';

async function seed() {
  console.log('🌱 Starting PostgreSQL seed...');

  try {
    // Clear existing events
    await db.delete(events);
    console.log('✅ Cleared existing data');

    // Create sample events
    const eventsData: NewEvent[] = [
      {
        name: 'Tech Conference 2024',
        description: 'Annual technology conference featuring the latest innovations',
        venue: 'Convention Center',
        eventDate: new Date('2024-06-15T09:00:00Z'),
        totalTickets: 1000,
        bookedTickets: 0,
        basePrice: '150.00',
        currentPrice: '150.00',
        priceFloor: '100.00',
        priceCeiling: '300.00',
        pricingRules: {
          timeBased: {
            enabled: true,
            weight: 0.4,
            rules: [
              { daysOut: 1, multiplier: 0.5 },
              { daysOut: 7, multiplier: 0.2 },
              { daysOut: 30, multiplier: 0.1 },
            ],
          },
          demandBased: {
            enabled: true,
            weight: 0.3,
            threshold: 10,
            multiplier: 0.15,
            timeWindow: 1,
          },
          inventoryBased: {
            enabled: true,
            weight: 0.3,
            threshold: 20,
            multiplier: 0.25,
          },
        },
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: 'Music Festival',
        description: 'Summer music festival with top artists',
        venue: 'Central Park',
        eventDate: new Date('2024-07-20T18:00:00Z'),
        totalTickets: 5000,
        bookedTickets: 0,
        basePrice: '75.00',
        currentPrice: '75.00',
        priceFloor: '50.00',
        priceCeiling: '150.00',
        pricingRules: {
          timeBased: {
            enabled: true,
            weight: 0.5,
            rules: [
              { daysOut: 1, multiplier: 0.3 },
              { daysOut: 7, multiplier: 0.15 },
              { daysOut: 30, multiplier: 0.05 },
            ],
          },
          demandBased: {
            enabled: true,
            weight: 0.3,
            threshold: 20,
            multiplier: 0.1,
            timeWindow: 2,
          },
          inventoryBased: {
            enabled: true,
            weight: 0.2,
            threshold: 15,
            multiplier: 0.2,
          },
        },
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: 'Startup Pitch Event',
        description: 'Entrepreneurs pitch their innovative ideas',
        venue: 'Innovation Hub',
        eventDate: new Date('2024-08-10T14:00:00Z'),
        totalTickets: 200,
        bookedTickets: 0,
        basePrice: '25.00',
        currentPrice: '25.00',
        priceFloor: '15.00',
        priceCeiling: '50.00',
        pricingRules: {
          timeBased: {
            enabled: true,
            weight: 0.3,
            rules: [
              { daysOut: 1, multiplier: 0.4 },
              { daysOut: 7, multiplier: 0.2 },
              { daysOut: 30, multiplier: 0.1 },
            ],
          },
          demandBased: {
            enabled: true,
            weight: 0.4,
            threshold: 5,
            multiplier: 0.2,
            timeWindow: 1,
          },
          inventoryBased: {
            enabled: true,
            weight: 0.3,
            threshold: 25,
            multiplier: 0.3,
          },
        },
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    const createdEvents = await db.insert(events).values(eventsData).returning();
    console.log(`✅ PostgreSQL seeded successfully!`);
    console.log(`📊 Created ${createdEvents.length} events:`);
    
    createdEvents.forEach(event => {
      console.log(`   - ${event.name} (${event.totalTickets} tickets, $${event.basePrice} base price)`);
    });

    return { message: 'Database seeded successfully', eventsCreated: createdEvents.length, events: createdEvents };
  } catch (error) {
    console.error('❌ Error seeding PostgreSQL:', error);
    throw error;
  }
}

if (require.main === module) {
  seed()
    .then(() => {
      console.log('🎉 Seed completed successfully!');
      process.exit(0);
    })
    .catch((err) => {
      console.error('💥 Seed failed:', err);
      process.exit(1);
    });
}

export { seed };
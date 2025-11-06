import { Test, TestingModule } from '@nestjs/testing';
import { PricingService } from '../pricing.service';
import { DatabaseService } from '../../database/database.service';
import { PricingEngine, PricingContext } from '@repo/database';

describe('Pricing Engine', () => {
  let service: PricingService;
  let databaseService: DatabaseService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PricingService,
        {
          provide: DatabaseService,
          useValue: {
            getDb: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<PricingService>(PricingService);
    databaseService = module.get<DatabaseService>(DatabaseService);
  });

  describe('Time-based pricing', () => {
    it('should apply correct multiplier for events tomorrow', async () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);

      const context: PricingContext = {
        eventId: 1,
        basePrice: 100,
        priceFloor: 50,
        priceCeiling: 200,
        totalTickets: 100,
        bookedTickets: 0,
        eventDate: tomorrow,
        pricingRules: {
          timeBased: {
            enabled: true,
            weight: 1.0,
            rules: [
              { daysOut: 1, multiplier: 0.5 },    // +50% for events tomorrow
              { daysOut: 7, multiplier: 0.2 },    // +20% for events within 7 days
              { daysOut: 30, multiplier: 0.1 },    // +10% for events within 30 days
            ]
          },
          demandBased: { enabled: false, weight: 0, threshold: 0, multiplier: 0, timeWindow: 0 },
          inventoryBased: { enabled: false, weight: 0, threshold: 0, multiplier: 0 },
        },
      };

      const price = await PricingEngine.calculateCurrentPrice(context);
      expect(price).toBe(150); // 100 * (1 + 0.5) = 150
    });

    it('should apply correct multiplier for events within 7 days', async () => {
      const in5Days = new Date();
      in5Days.setDate(in5Days.getDate() + 5);

      const context: PricingContext = {
        eventId: 1,
        basePrice: 100,
        priceFloor: 50,
        priceCeiling: 200,
        totalTickets: 100,
        bookedTickets: 0,
        eventDate: in5Days,
        pricingRules: {
          timeBased: {
            enabled: true,
            weight: 1.0,
            rules: [
              { daysOut: 1, multiplier: 0.5 },    // +50% for events tomorrow
              { daysOut: 7, multiplier: 0.2 },    // +20% for events within 7 days
              { daysOut: 30, multiplier: 0.1 },    // +10% for events within 30 days
            ]
          },
          demandBased: { enabled: false, weight: 0, threshold: 0, multiplier: 0, timeWindow: 0 },
          inventoryBased: { enabled: false, weight: 0, threshold: 0, multiplier: 0 },
        },
      };

      const price = await PricingEngine.calculateCurrentPrice(context);
      expect(price).toBe(120); // 100 * (1 + 0.2) = 120
    });
  });

  describe('Inventory-based pricing', () => {
    it('should apply multiplier when inventory is low', async () => {
      const context: PricingContext = {
        eventId: 1,
        basePrice: 100,
        priceFloor: 50,
        priceCeiling: 200,
        totalTickets: 100,
        bookedTickets: 85, // Only 15 tickets remaining (15%)
        eventDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
        pricingRules: {
          timeBased: { enabled: false, weight: 0, rules: [] },
          demandBased: { enabled: false, weight: 0, threshold: 0, multiplier: 0, timeWindow: 0 },
          inventoryBased: {
            enabled: true,
            weight: 1.0,
            threshold: 20, // 20% threshold
            multiplier: 0.25 // +25% when below threshold
          },
        },
      };

      const price = await PricingEngine.calculateCurrentPrice(context);
      expect(price).toBe(125); // 100 * (1 + 0.25) = 125
    });

    it('should not apply multiplier when inventory is sufficient', async () => {
      const context: PricingContext = {
        eventId: 1,
        basePrice: 100,
        priceFloor: 50,
        priceCeiling: 200,
        totalTickets: 100,
        bookedTickets: 30, // 70 tickets remaining (70%)
        eventDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
        pricingRules: {
          timeBased: { enabled: false, weight: 0, rules: [] },
          demandBased: { enabled: false, weight: 0, threshold: 0, multiplier: 0, timeWindow: 0 },
          inventoryBased: {
            enabled: true,
            weight: 1.0,
            threshold: 20, // 20% threshold
            multiplier: 0.25 // +25% when below threshold
          },
        },
      };

      const price = await PricingEngine.calculateCurrentPrice(context);
      expect(price).toBe(100); // No adjustment applied
    });
  });

  describe('Combined pricing rules', () => {
    it('should combine multiple rules with weights', async () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);

      const context: PricingContext = {
        eventId: 1,
        basePrice: 100,
        priceFloor: 50,
        priceCeiling: 200,
        totalTickets: 100,
        bookedTickets: 85, // Low inventory
        eventDate: tomorrow,
        pricingRules: {
          timeBased: {
            enabled: true,
            weight: 0.6, // 60% weight
            rules: [
              { daysOut: 1, multiplier: 0.5 },    // +50% for events tomorrow
            ]
          },
          demandBased: { enabled: false, weight: 0, threshold: 0, multiplier: 0, timeWindow: 0 },
          inventoryBased: {
            enabled: true,
            weight: 0.4, // 40% weight
            threshold: 20,
            multiplier: 0.25 // +25% when below threshold
          },
        },
      };

      const price = await PricingEngine.calculateCurrentPrice(context);
      // Expected: 100 * (1 + (0.5 * 0.6) + (0.25 * 0.4)) = 100 * (1 + 0.3 + 0.1) = 140
      expect(price).toBe(140);
    });
  });

  describe('Floor and ceiling constraints', () => {
    it('should respect price floor', async () => {
      const context: PricingContext = {
        eventId: 1,
        basePrice: 100,
        priceFloor: 150, // Floor higher than base price
        priceCeiling: 200,
        totalTickets: 100,
        bookedTickets: 0,
        eventDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        pricingRules: {
          timeBased: { enabled: false, weight: 0, rules: [] },
          demandBased: { enabled: false, weight: 0, threshold: 0, multiplier: 0, timeWindow: 0 },
          inventoryBased: { enabled: false, weight: 0, threshold: 0, multiplier: 0 },
        },
      };

      const price = await PricingEngine.calculateCurrentPrice(context);
      expect(price).toBe(150); // Should be floor price
    });

    it('should respect price ceiling', async () => {
      const context: PricingContext = {
        eventId: 1,
        basePrice: 100,
        priceFloor: 50,
        priceCeiling: 120, // Ceiling lower than calculated price
        totalTickets: 100,
        bookedTickets: 0,
        eventDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000), // Tomorrow
        pricingRules: {
          timeBased: {
            enabled: true,
            weight: 1.0,
            rules: [
              { daysOut: 1, multiplier: 0.5 },    // +50% for events tomorrow
            ]
          },
          demandBased: { enabled: false, weight: 0, threshold: 0, multiplier: 0, timeWindow: 0 },
          inventoryBased: { enabled: false, weight: 0, threshold: 0, multiplier: 0 },
        },
      };

      const price = await PricingEngine.calculateCurrentPrice(context);
      expect(price).toBe(120); // Should be ceiling price (150 would be calculated, but ceiling is 120)
    });
  });
});



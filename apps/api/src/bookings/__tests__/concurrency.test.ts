import { Test, TestingModule } from '@nestjs/testing';
import { BookingsService } from '../bookings.service';
import { DatabaseService } from '../../database/database.service';
import { PricingService } from '../../events/pricing.service';
import { CreateBookingDto } from '../dto/create-booking.dto';

describe('Concurrent Bookings', () => {
  let service: BookingsService;
  let databaseService: DatabaseService;
  let pricingService: PricingService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BookingsService,
        {
          provide: DatabaseService,
          useValue: {
            getDb: jest.fn(),
          },
        },
        {
          provide: PricingService,
          useValue: {
            updateEventPrice: jest.fn().mockResolvedValue(100),
          },
        },
      ],
    }).compile();

    service = module.get<BookingsService>(BookingsService);
    databaseService = module.get<DatabaseService>(DatabaseService);
    pricingService = module.get<PricingService>(PricingService);
  });

  it('prevents overbooking of last ticket', async () => {
    // Mock database with event having only 1 ticket remaining
    const mockDb = {
      transaction: jest.fn(),
    };

    const mockEvent = {
      id: 1,
      name: 'Test Event',
      totalTickets: 10,
      bookedTickets: 9, // Only 1 ticket remaining
      isActive: true,
      basePrice: '100.00',
      priceFloor: '50.00',
      priceCeiling: '200.00',
      pricingRules: {
        timeBased: { enabled: false, weight: 0, rules: [] },
        demandBased: { enabled: false, weight: 0, threshold: 0, multiplier: 0, timeWindow: 0 },
        inventoryBased: { enabled: false, weight: 0, threshold: 0, multiplier: 0 },
      },
    };

    const mockTransaction = jest.fn();
    mockDb.transaction.mockImplementation((callback) => callback(mockTransaction));

    // Mock transaction methods
    mockTransaction.select = jest.fn().mockReturnValue({
      from: jest.fn().mockReturnValue({
        where: jest.fn().mockReturnValue({
          for: jest.fn().mockReturnValue({
            limit: jest.fn().mockResolvedValue([mockEvent]),
          }),
        }),
      }),
    });

    mockTransaction.insert = jest.fn().mockReturnValue({
      values: jest.fn().mockReturnValue({
        returning: jest.fn().mockResolvedValue([{ id: 1, eventId: 1, userEmail: 'test@example.com', quantity: 1, pricePaid: '100.00' }]),
      }),
    });

    mockTransaction.update = jest.fn().mockReturnValue({
      set: jest.fn().mockReturnValue({
        where: jest.fn().mockResolvedValue(undefined),
      }),
    });

    databaseService.getDb = jest.fn().mockReturnValue(mockDb);

    // Create two simultaneous booking requests for the last ticket
    const bookingDto1: CreateBookingDto = {
      eventId: 1,
      userEmail: 'user1@example.com',
      quantity: 1,
    };

    const bookingDto2: CreateBookingDto = {
      eventId: 1,
      userEmail: 'user2@example.com',
      quantity: 1,
    };

    // Execute both bookings simultaneously
    const [result1, result2] = await Promise.allSettled([
      service.create(bookingDto1),
      service.create(bookingDto2),
    ]);

    // Assert: Exactly 1 should succeed, 1 should fail
    const successCount = [result1, result2].filter(result => result.status === 'fulfilled').length;
    const failureCount = [result1, result2].filter(result => result.status === 'rejected').length;

    expect(successCount).toBe(1);
    expect(failureCount).toBe(1);

    // Verify that the failed booking has the correct error message
    const failedResult = [result1, result2].find(result => result.status === 'rejected');
    if (failedResult && failedResult.status === 'rejected') {
      expect(failedResult.reason.message).toContain('Only 0 tickets available');
    }
  });

  it('allows multiple bookings when sufficient tickets available', async () => {
    // Mock database with event having multiple tickets available
    const mockDb = {
      transaction: jest.fn(),
    };

    const mockEvent = {
      id: 1,
      name: 'Test Event',
      totalTickets: 10,
      bookedTickets: 5, // 5 tickets remaining
      isActive: true,
      basePrice: '100.00',
      priceFloor: '50.00',
      priceCeiling: '200.00',
      pricingRules: {
        timeBased: { enabled: false, weight: 0, rules: [] },
        demandBased: { enabled: false, weight: 0, threshold: 0, multiplier: 0, timeWindow: 0 },
        inventoryBased: { enabled: false, weight: 0, threshold: 0, multiplier: 0 },
      },
    };

    const mockTransaction = jest.fn();
    mockDb.transaction.mockImplementation((callback) => callback(mockTransaction));

    // Mock transaction methods
    mockTransaction.select = jest.fn().mockReturnValue({
      from: jest.fn().mockReturnValue({
        where: jest.fn().mockReturnValue({
          for: jest.fn().mockReturnValue({
            limit: jest.fn().mockResolvedValue([mockEvent]),
          }),
        }),
      }),
    });

    mockTransaction.insert = jest.fn().mockReturnValue({
      values: jest.fn().mockReturnValue({
        returning: jest.fn().mockResolvedValue([{ id: 1, eventId: 1, userEmail: 'test@example.com', quantity: 1, pricePaid: '100.00' }]),
      }),
    });

    mockTransaction.update = jest.fn().mockReturnValue({
      set: jest.fn().mockReturnValue({
        where: jest.fn().mockResolvedValue(undefined),
      }),
    });

    databaseService.getDb = jest.fn().mockReturnValue(mockDb);

    // Create two booking requests for 2 tickets each (total 4, but 5 available)
    const bookingDto1: CreateBookingDto = {
      eventId: 1,
      userEmail: 'user1@example.com',
      quantity: 2,
    };

    const bookingDto2: CreateBookingDto = {
      eventId: 1,
      userEmail: 'user2@example.com',
      quantity: 2,
    };

    // Execute both bookings simultaneously
    const [result1, result2] = await Promise.allSettled([
      service.create(bookingDto1),
      service.create(bookingDto2),
    ]);

    // Assert: Both should succeed
    expect(result1.status).toBe('fulfilled');
    expect(result2.status).toBe('fulfilled');
  });
});



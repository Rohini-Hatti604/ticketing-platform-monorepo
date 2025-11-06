import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { events, bookings, Booking, NewBooking } from '@repo/database';
import { eq, desc, and } from 'drizzle-orm';
import { CreateBookingDto } from './dto/create-booking.dto';
import { PricingEngine } from '@repo/database';

@Injectable()
export class BookingsService {
  constructor(private readonly databaseService: DatabaseService) {}

  async create(createBookingDto: CreateBookingDto): Promise<Booking> {
    const db = this.databaseService.getDb();
    
    // Start transaction for atomic booking
    return await db.transaction(async (tx) => {
      // 1. Get event and lock it for update
      const [event] = await tx
        .select()
        .from(events)
        .where(eq(events.id, createBookingDto.eventId))
        .for('update')
        .limit(1);

      if (!event) {
        throw new NotFoundException(`Event with ID ${createBookingDto.eventId} not found`);
      }

      // 2. Check availability
      const availableTickets = event.totalTickets - event.bookedTickets;
      if (availableTickets < createBookingDto.quantity) {
        throw new BadRequestException(
          `Not enough tickets available. Requested: ${createBookingDto.quantity}, Available: ${availableTickets}`
        );
      }

      // 3. Calculate current price
      const pricingContext = {
        eventId: event.id,
        basePrice: parseFloat(event.basePrice),
        priceFloor: parseFloat(event.priceFloor),
        priceCeiling: parseFloat(event.priceCeiling),
        totalTickets: event.totalTickets,
        bookedTickets: event.bookedTickets,
        eventDate: event.eventDate,
        pricingRules: event.pricingRules,
      };

      const currentPrice = await PricingEngine.calculateCurrentPrice(pricingContext);
      const totalPrice = currentPrice * createBookingDto.quantity;

      // 4. Create booking
      const newBooking: NewBooking = {
        eventId: createBookingDto.eventId,
        userEmail: createBookingDto.userEmail,
        quantity: createBookingDto.quantity,
        pricePaid: totalPrice.toString(),
        bookingTimestamp: new Date(),
        createdAt: new Date(),
      };

      const [createdBooking] = await tx.insert(bookings).values(newBooking).returning();

      // 5. Update event booked tickets count
      await tx
        .update(events)
        .set({ 
          bookedTickets: event.bookedTickets + createBookingDto.quantity,
          currentPrice: currentPrice.toString(),
          updatedAt: new Date()
        })
        .where(eq(events.id, event.id));

      if (!createdBooking) {
        throw new BadRequestException('Failed to create booking');
      }
      return createdBooking;
    });
  }

  async findAll(options: { page: number; limit: number; eventId?: number; userEmail?: string }) {
    const db = this.databaseService.getDb();
    const { page, limit, eventId, userEmail } = options;
    const offset = (page - 1) * limit;

    // Build where condition dynamically
    let whereCondition;
    const conditions = [];
    
    if (eventId) {
      conditions.push(eq(bookings.eventId, eventId));
    }
    
    if (userEmail) {
      conditions.push(eq(bookings.userEmail, userEmail));
    }
    
    whereCondition = conditions.length > 0 
      ? (conditions.length === 1 ? conditions[0] : and(...conditions)!)
      : undefined; // No conditions means fetch all

    // Build queries with proper error handling
    try {
      // Build bookings query - apply where condition if present
      const bookingsBase = db.select().from(bookings);
      const bookingsWithWhere = whereCondition 
        ? bookingsBase.where(whereCondition)
        : bookingsBase;
      const bookingsQuery = bookingsWithWhere
        .orderBy(desc(bookings.bookingTimestamp))
        .limit(limit)
        .offset(offset);
      
      // Build count query - apply where condition if present
      const countBase = db.select({ count: bookings.id }).from(bookings);
      const countQuery = whereCondition 
        ? countBase.where(whereCondition)
        : countBase;
      
      const [bookingsList, totalCount] = await Promise.all([
        bookingsQuery,
        countQuery
      ]);

      return {
        bookings: bookingsList,
        pagination: {
          page,
          limit,
          total: totalCount.length,
          totalPages: Math.ceil(totalCount.length / limit),
        },
      };
    } catch (error: any) {
      console.error('❌ Error fetching bookings:', error.message);
      console.error('   Stack:', error.stack);
      throw error;
    }
  }

  async findOne(id: number): Promise<Booking> {
    const db = this.databaseService.getDb();
    const [booking] = await db.select().from(bookings).where(eq(bookings.id, id)).limit(1);
    
    if (!booking) {
      throw new NotFoundException(`Booking with ID ${id} not found`);
    }

    return booking;
  }

  async findByEvent(eventId: number): Promise<Booking[]> {
    const db = this.databaseService.getDb();
    return db
      .select()
      .from(bookings)
      .where(eq(bookings.eventId, eventId))
      .orderBy(desc(bookings.bookingTimestamp));
  }
}
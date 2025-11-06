import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { events, bookings, Event, NewEvent } from '@repo/database';
import { eq, desc, ilike, and, gte } from 'drizzle-orm';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { PricingEngine } from '@repo/database';

@Injectable()
export class EventsService {
  constructor(private readonly databaseService: DatabaseService) {}

  async findAll(options: { page: number; limit: number; search?: string }) {
    const maxRetries = 3;
    let lastError: any;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const db = this.databaseService.getDb();
        const { page, limit, search } = options;
        const offset = (page - 1) * limit;

        let whereCondition = eq(events.isActive, true);
        if (search) {
          whereCondition = and(
            eq(events.isActive, true),
            ilike(events.name, `%${search}%`)
          )!;
        }

        const [eventsList, totalCount] = await Promise.all([
          db
            .select()
            .from(events)
            .where(whereCondition)
            .orderBy(desc(events.eventDate))
            .limit(limit)
            .offset(offset),
          db.select({ count: events.id }).from(events).where(eq(events.isActive, true))
        ]);

        return {
          events: eventsList,
          pagination: {
            page,
            limit,
            total: totalCount.length,
            totalPages: Math.ceil(totalCount.length / limit),
          },
        };
      } catch (error: any) {
        lastError = error;
        
        // Check if it's a connection error that we can retry
        const isRetryable = error.message?.includes('ECONNRESET') || 
                          error.message?.includes('connection') ||
                          error.message?.includes('ECONNREFUSED');
        
        if (isRetryable && attempt < maxRetries) {
          console.warn(`⚠️ Database connection error (attempt ${attempt}/${maxRetries}):`, error.message);
          console.warn('   Retrying in 500ms...');
          await new Promise(resolve => setTimeout(resolve, 500));
          continue;
        }
        
        // Not retryable or max retries reached
        console.error('❌ Error fetching events:', error.message);
        console.error('   Stack:', error.stack);
        throw error;
      }
    }
    
    // Should never reach here, but just in case
    throw lastError || new Error('Failed to fetch events after retries');
  }

  async findOne(id: number): Promise<Event> {
    const db = this.databaseService.getDb();
    const event = await db.select().from(events).where(eq(events.id, id)).limit(1);
    
    if (!event[0]) {
      throw new NotFoundException(`Event with ID ${id} not found`);
    }

    return event[0];
  }

  async create(createEventDto: CreateEventDto): Promise<Event> {
    const db = this.databaseService.getDb();
    
    const newEvent: NewEvent = {
      ...createEventDto,
      bookedTickets: 0,
      currentPrice: createEventDto.basePrice.toString(),
      basePrice: createEventDto.basePrice.toString(),
      priceFloor: createEventDto.priceFloor.toString(),
      priceCeiling: createEventDto.priceCeiling.toString(),
      eventDate: new Date(createEventDto.eventDate),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const [createdEvent] = await db.insert(events).values(newEvent).returning();
    if (!createdEvent) {
      throw new NotFoundException('Failed to create event');
    }
    return createdEvent;
  }

  async update(id: number, updateEventDto: UpdateEventDto): Promise<Event> {
    const db = this.databaseService.getDb();
    
    // Convert update DTO to proper types
    const updateData: any = {
      ...updateEventDto,
      updatedAt: new Date(),
    };
    
    // Convert price numbers to strings if present
    if (updateEventDto.basePrice !== undefined) {
      updateData.basePrice = updateEventDto.basePrice.toString();
    }
    if (updateEventDto.priceFloor !== undefined) {
      updateData.priceFloor = updateEventDto.priceFloor.toString();
    }
    if (updateEventDto.priceCeiling !== undefined) {
      updateData.priceCeiling = updateEventDto.priceCeiling.toString();
    }
    // Convert eventDate string to Date if present
    if (updateEventDto.eventDate !== undefined) {
      updateData.eventDate = new Date(updateEventDto.eventDate);
    }
    
    const [updatedEvent] = await db
      .update(events)
      .set(updateData)
      .where(eq(events.id, id))
      .returning();

    if (!updatedEvent) {
      throw new NotFoundException(`Event with ID ${id} not found`);
    }

    return updatedEvent;
  }

  async getPricing(id: number) {
    const event = await this.findOne(id);
    return PricingEngine.getPriceBreakdown(id);
  }

  async getAvailableTickets(id: number): Promise<number> {
    const event = await this.findOne(id);
    return event.totalTickets - event.bookedTickets;
  }

  async updateBookedTickets(id: number, quantity: number): Promise<void> {
    const db = this.databaseService.getDb();
    
    // Calculate total booked tickets for this event
    const eventBookings = await db
      .select({ quantity: bookings.quantity })
      .from(bookings)
      .where(eq(bookings.eventId, id));
    
    const totalBooked = eventBookings.reduce((sum, b) => sum + b.quantity, 0);
    
    await db
      .update(events)
      .set({ 
        bookedTickets: totalBooked,
        updatedAt: new Date()
      })
      .where(eq(events.id, id));
  }
}
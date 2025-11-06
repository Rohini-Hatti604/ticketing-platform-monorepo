import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { events, PricingEngine, PricingContext } from '@repo/database';
import { eq } from 'drizzle-orm';

@Injectable()
export class PricingService {
  constructor(private readonly databaseService: DatabaseService) {}

  async updateEventPrice(eventId: number): Promise<number> {
    const db = this.databaseService.getDb();
    
    const event = await db.select().from(events).where(eq(events.id, eventId)).limit(1);
    if (!event[0]) {
      throw new Error('Event not found');
    }

    const eventData = event[0];
    const context: PricingContext = {
      eventId,
      basePrice: parseFloat(eventData.basePrice),
      priceFloor: parseFloat(eventData.priceFloor),
      priceCeiling: parseFloat(eventData.priceCeiling),
      totalTickets: eventData.totalTickets,
      bookedTickets: eventData.bookedTickets,
      eventDate: eventData.eventDate,
      pricingRules: eventData.pricingRules,
    };

    const newPrice = await PricingEngine.calculateCurrentPrice(context);
    
    // Update the event with new price
    await db
      .update(events)
      .set({ 
        currentPrice: newPrice.toString(),
        updatedAt: new Date()
      })
      .where(eq(events.id, eventId));

    return newPrice;
  }

  async getPriceBreakdown(eventId: number) {
    return await PricingEngine.getPriceBreakdown(eventId);
  }
}



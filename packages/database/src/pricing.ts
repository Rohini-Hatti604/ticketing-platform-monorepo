import { getDb, events, bookings } from './index';
import { eq, and, gte } from 'drizzle-orm';

export interface PricingRules {
  timeBased: {
    enabled: boolean;
    weight: number;
    rules: Array<{ daysOut: number; multiplier: number }>;
  };
  demandBased: {
    enabled: boolean;
    weight: number;
    threshold: number;
    multiplier: number;
    timeWindow: number; // hours
  };
  inventoryBased: {
    enabled: boolean;
    weight: number;
    threshold: number; // percentage
    multiplier: number;
  };
}

export interface PricingContext {
  eventId: number;
  basePrice: number;
  priceFloor: number;
  priceCeiling: number;
  totalTickets: number;
  bookedTickets: number;
  eventDate: Date;
  pricingRules: PricingRules;
}

export class PricingEngine {
  /**
   * Calculate current price for an event based on all pricing rules
   */
  static async calculateCurrentPrice(context: PricingContext): Promise<number> {
    const adjustments: number[] = [];

    // Time-based adjustment
    if (context.pricingRules.timeBased.enabled) {
      const timeAdjustment = this.calculateTimeBasedAdjustment(
        context.eventDate,
        context.pricingRules.timeBased
      );
      adjustments.push(timeAdjustment * context.pricingRules.timeBased.weight);
    }

    // Demand-based adjustment
    if (context.pricingRules.demandBased.enabled) {
      const demandAdjustment = await this.calculateDemandBasedAdjustment(
        context.eventId,
        context.pricingRules.demandBased
      );
      adjustments.push(demandAdjustment * context.pricingRules.demandBased.weight);
    }

    // Inventory-based adjustment
    if (context.pricingRules.inventoryBased.enabled) {
      const inventoryAdjustment = this.calculateInventoryBasedAdjustment(
        context.totalTickets,
        context.bookedTickets,
        context.pricingRules.inventoryBased
      );
      adjustments.push(inventoryAdjustment * context.pricingRules.inventoryBased.weight);
    }

    // Calculate final price
    const totalAdjustment = adjustments.reduce((sum, adj) => sum + adj, 0);
    const calculatedPrice = context.basePrice * (1 + totalAdjustment);

    // Apply floor and ceiling constraints
    return Math.max(
      context.priceFloor,
      Math.min(context.priceCeiling, calculatedPrice)
    );
  }

  /**
   * Time-based pricing: closer to event = higher price
   */
  private static calculateTimeBasedAdjustment(
    eventDate: Date,
    rules: PricingRules['timeBased']
  ): number {
    const now = new Date();
    const daysUntilEvent = Math.ceil((eventDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    // Find the applicable rule (rules should be sorted by daysOut descending)
    const applicableRule = rules.rules
      .sort((a, b) => b.daysOut - a.daysOut)
      .find(rule => daysUntilEvent <= rule.daysOut);

    if (!applicableRule) {
      return 0; // No adjustment if no rule applies
    }

    return applicableRule.multiplier;
  }

  /**
   * Demand-based pricing: high booking velocity = higher price
   */
  private static async calculateDemandBasedAdjustment(
    eventId: number,
    rules: PricingRules['demandBased']
  ): Promise<number> {
    const timeWindowStart = new Date();
    timeWindowStart.setHours(timeWindowStart.getHours() - rules.timeWindow);

    const recentBookings = await getDb()
      .select({ count: bookings.id })
      .from(bookings)
      .where(
        and(
          eq(bookings.eventId, eventId),
          gte(bookings.bookingTimestamp, timeWindowStart)
        )
      );

    const bookingCount = recentBookings.length;

    if (bookingCount >= rules.threshold) {
      return rules.multiplier;
    }

    return 0;
  }

  /**
   * Inventory-based pricing: fewer tickets = higher price
   */
  private static calculateInventoryBasedAdjustment(
    totalTickets: number,
    bookedTickets: number,
    rules: PricingRules['inventoryBased']
  ): number {
    const remainingTickets = totalTickets - bookedTickets;
    const remainingPercentage = (remainingTickets / totalTickets) * 100;

    if (remainingPercentage <= rules.threshold) {
      return rules.multiplier;
    }

    return 0;
  }

  /**
   * Get price breakdown for an event (useful for frontend display)
   */
  static async getPriceBreakdown(eventId: number): Promise<{
    basePrice: number;
    currentPrice: number;
    adjustments: {
      timeBased: { enabled: boolean; adjustment: number; description: string };
      demandBased: { enabled: boolean; adjustment: number; description: string };
      inventoryBased: { enabled: boolean; adjustment: number; description: string };
    };
  }> {
    const event = await getDb().select().from(events).where(eq(events.id, eventId)).limit(1);
    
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

    const adjustments = {
      timeBased: {
        enabled: context.pricingRules.timeBased.enabled,
        adjustment: context.pricingRules.timeBased.enabled 
          ? this.calculateTimeBasedAdjustment(context.eventDate, context.pricingRules.timeBased)
          : 0,
        description: this.getTimeBasedDescription(context.eventDate, context.pricingRules.timeBased)
      },
      demandBased: {
        enabled: context.pricingRules.demandBased.enabled,
        adjustment: context.pricingRules.demandBased.enabled
          ? await this.calculateDemandBasedAdjustment(eventId, context.pricingRules.demandBased)
          : 0,
        description: await this.getDemandBasedDescription(eventId, context.pricingRules.demandBased)
      },
      inventoryBased: {
        enabled: context.pricingRules.inventoryBased.enabled,
        adjustment: context.pricingRules.inventoryBased.enabled
          ? this.calculateInventoryBasedAdjustment(context.totalTickets, context.bookedTickets, context.pricingRules.inventoryBased)
          : 0,
        description: this.getInventoryBasedDescription(context.totalTickets, context.bookedTickets, context.pricingRules.inventoryBased)
      }
    };

    const currentPrice = await this.calculateCurrentPrice(context);

    return {
      basePrice: context.basePrice,
      currentPrice,
      adjustments
    };
  }

  private static getTimeBasedDescription(eventDate: Date, rules: PricingRules['timeBased']): string {
    const now = new Date();
    const daysUntilEvent = Math.ceil((eventDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysUntilEvent <= 0) return 'Event has passed';
    if (daysUntilEvent <= 1) return 'Event is tomorrow';
    if (daysUntilEvent <= 7) return 'Event is within 7 days';
    if (daysUntilEvent <= 30) return 'Event is within 30 days';
    return 'Event is more than 30 days away';
  }

  private static async getDemandBasedDescription(eventId: number, rules: PricingRules['demandBased']): Promise<string> {
    const timeWindowStart = new Date();
    timeWindowStart.setHours(timeWindowStart.getHours() - rules.timeWindow);

    const recentBookings = await getDb()
      .select({ count: bookings.id })
      .from(bookings)
      .where(
        and(
          eq(bookings.eventId, eventId),
          gte(bookings.bookingTimestamp, timeWindowStart)
        )
      );

    const bookingCount = recentBookings.length;
    return `${bookingCount} bookings in the last ${rules.timeWindow} hours (threshold: ${rules.threshold})`;
  }

  private static getInventoryBasedDescription(totalTickets: number, bookedTickets: number, rules: PricingRules['inventoryBased']): string {
    const remainingTickets = totalTickets - bookedTickets;
    const remainingPercentage = (remainingTickets / totalTickets) * 100;
    return `${remainingTickets} tickets remaining (${remainingPercentage.toFixed(1)}%) - threshold: ${rules.threshold}%`;
  }
}
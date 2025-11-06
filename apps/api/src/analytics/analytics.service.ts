import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { events, bookings } from '@repo/database';
import { eq, and, gte, lte, sql, desc } from 'drizzle-orm';

@Injectable()
export class AnalyticsService {
  constructor(private readonly databaseService: DatabaseService) {}

  async getEventAnalytics(eventId: number) {
    const db = this.databaseService.getDb();
    
    const [event] = await db.select().from(events).where(eq(events.id, eventId)).limit(1);
    if (!event) {
      throw new Error('Event not found');
    }

    const eventBookings = await db
      .select()
      .from(bookings)
      .where(eq(bookings.eventId, eventId));

    const totalRevenue = eventBookings.reduce((sum, booking) => sum + parseFloat(booking.pricePaid), 0);
    const totalTicketsSold = eventBookings.reduce((sum, booking) => sum + booking.quantity, 0);
    const averagePrice = totalTicketsSold > 0 ? totalRevenue / totalTicketsSold : 0;

    // Booking velocity (bookings per hour)
    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
    const recentBookings = eventBookings.filter(
      booking => booking.bookingTimestamp >= oneHourAgo
    );

    return {
      event: {
        id: event.id,
        name: event.name,
        totalTickets: event.totalTickets,
        bookedTickets: event.bookedTickets,
        currentPrice: parseFloat(event.currentPrice),
      },
      analytics: {
        totalRevenue,
        totalTicketsSold,
        averagePrice,
        bookingVelocity: recentBookings.length,
        occupancyRate: (event.bookedTickets / event.totalTickets) * 100,
        remainingTickets: event.totalTickets - event.bookedTickets,
      },
    };
  }

  async getOverviewAnalytics(options: { startDate?: Date; endDate?: Date }) {
    const db = this.databaseService.getDb();
    const { startDate, endDate } = options;

    let whereCondition = undefined;
    if (startDate && endDate) {
      whereCondition = and(
        gte(bookings.bookingTimestamp, startDate),
        lte(bookings.bookingTimestamp, endDate)
      )!;
    } else if (startDate) {
      whereCondition = gte(bookings.bookingTimestamp, startDate);
    } else if (endDate) {
      whereCondition = lte(bookings.bookingTimestamp, endDate);
    }

    const [totalBookings, totalRevenue, totalTicketsSold] = await Promise.all([
      db.select({ count: bookings.id }).from(bookings).where(whereCondition),
      db.select({ 
        total: sql<number>`sum(${bookings.pricePaid})::numeric` 
      }).from(bookings).where(whereCondition),
      db.select({ 
        total: sql<number>`sum(${bookings.quantity})` 
      }).from(bookings).where(whereCondition),
    ]);

    const activeEvents = await db
      .select({ count: events.id })
      .from(events)
      .where(eq(events.isActive, true));

    const revenueValue = totalRevenue[0]?.total ? parseFloat(String(totalRevenue[0].total)) : 0;
    const ticketsSoldValue = totalTicketsSold[0]?.total || 0;
    
    return {
      overview: {
        totalBookings: totalBookings.length,
        totalRevenue: revenueValue,
        totalTicketsSold: ticketsSoldValue,
        activeEvents: activeEvents.length,
        averageTicketPrice: ticketsSoldValue > 0 
          ? revenueValue / ticketsSoldValue 
          : 0,
      },
    };
  }

  async getRevenueAnalytics(options: { startDate?: Date; endDate?: Date }) {
    const db = this.databaseService.getDb();
    const { startDate, endDate } = options;

    let whereCondition = undefined;
    if (startDate && endDate) {
      whereCondition = and(
        gte(bookings.bookingTimestamp, startDate),
        lte(bookings.bookingTimestamp, endDate)
      )!;
    } else if (startDate) {
      whereCondition = gte(bookings.bookingTimestamp, startDate);
    } else if (endDate) {
      whereCondition = lte(bookings.bookingTimestamp, endDate);
    }

    // Revenue by event
    const revenueByEvent = await db
      .select({
        eventId: bookings.eventId,
        eventName: events.name,
        totalRevenue: sql<number>`sum(${bookings.pricePaid})::numeric`,
        ticketCount: sql<number>`sum(${bookings.quantity})`,
      })
      .from(bookings)
      .innerJoin(events, eq(bookings.eventId, events.id))
      .where(whereCondition)
      .groupBy(bookings.eventId, events.name)
      .orderBy(desc(sql`sum(${bookings.pricePaid})`));

    // Daily revenue trend
    const dailyRevenue = await db
      .select({
        date: sql<string>`date(${bookings.bookingTimestamp})`,
        revenue: sql<number>`sum(${bookings.pricePaid})::numeric`,
        bookings: sql<number>`count(*)`,
      })
      .from(bookings)
      .where(whereCondition)
      .groupBy(sql`date(${bookings.bookingTimestamp})`)
      .orderBy(sql`date(${bookings.bookingTimestamp})`);

    return {
      revenueByEvent,
      dailyRevenue,
    };
  }
}
import { pgTable, serial, text, timestamp, integer, decimal, json, boolean } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Events table
export const events = pgTable('events', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  description: text('description'),
  venue: text('venue').notNull(),
  eventDate: timestamp('event_date', { withTimezone: true }).notNull(),
  totalTickets: integer('total_tickets').notNull(),
  bookedTickets: integer('booked_tickets').default(0).notNull(),
  basePrice: decimal('base_price', { precision: 10, scale: 2 }).notNull(),
  currentPrice: decimal('current_price', { precision: 10, scale: 2 }).notNull(),
  priceFloor: decimal('price_floor', { precision: 10, scale: 2 }).notNull(),
  priceCeiling: decimal('price_ceiling', { precision: 10, scale: 2 }).notNull(),
  pricingRules: json('pricing_rules').$type<{
    timeBased: { enabled: boolean; weight: number; rules: Array<{ daysOut: number; multiplier: number }> };
    demandBased: { enabled: boolean; weight: number; threshold: number; multiplier: number; timeWindow: number };
    inventoryBased: { enabled: boolean; weight: number; threshold: number; multiplier: number };
  }>().notNull(),
  isActive: boolean('is_active').default(true).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

// Bookings table
export const bookings = pgTable('bookings', {
  id: serial('id').primaryKey(),
  eventId: integer('event_id').notNull().references(() => events.id),
  userEmail: text('user_email').notNull(),
  quantity: integer('quantity').notNull(),
  pricePaid: decimal('price_paid', { precision: 10, scale: 2 }).notNull(),
  bookingTimestamp: timestamp('booking_timestamp', { withTimezone: true }).defaultNow().notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

// Relations
export const eventsRelations = relations(events, ({ many }) => ({
  bookings: many(bookings),
}));

export const bookingsRelations = relations(bookings, ({ one }) => ({
  event: one(events, {
    fields: [bookings.eventId],
    references: [events.id],
  }),
}));

// Types for TypeScript
export type Event = typeof events.$inferSelect;
export type NewEvent = typeof events.$inferInsert;
export type Booking = typeof bookings.$inferSelect;
export type NewBooking = typeof bookings.$inferInsert;
# Design Document: Dynamic Ticketing Platform

## Architecture Overview

This ticketing platform implements a sophisticated dynamic pricing system using a monorepo architecture with NestJS backend and Next.js frontend. The core challenge was building a pricing engine that automatically adjusts ticket prices based on three key factors: time until event, booking velocity, and remaining inventory.

## Dynamic Pricing Algorithm Implementation

### Core Formula
The pricing engine uses a weighted formula: `currentPrice = basePrice × (1 + sum of weighted adjustments)`

### Three Pricing Rules

**1. Time-Based Pricing**
- Implements configurable rules based on days until event
- Example: +50% for events tomorrow, +20% for events within 7 days, +10% for events within 30 days
- Uses a weight system (default 0.4) to control influence on final price

**2. Demand-Based Pricing**
- Monitors booking velocity within a configurable time window
- Example: +15% if more than 10 bookings in the last hour
- Uses weight system (default 0.3) and configurable thresholds

**3. Inventory-Based Pricing**
- Increases price as tickets sell out
- Example: +25% when less than 20% of tickets remain
- Uses weight system (default 0.3) with configurable inventory thresholds

### Design Choices
- **Configurable Weights**: Each rule has adjustable weights via environment variables
- **Floor/Ceiling Constraints**: Prices respect minimum and maximum bounds
- **Deterministic Calculation**: Same inputs always produce same output for testing
- **Real-time Updates**: Prices recalculated on every booking and API call

## Concurrency Control Solution

### The Problem
Preventing overselling when multiple users simultaneously book the last available tickets.

### Solution: Database Transactions with Row-Level Locking
```typescript
await db.transaction(async (tx) => {
  // Lock the event row for update
  const event = await tx.select().from(events)
    .where(eq(events.id, eventId))
    .for('update')
    .limit(1);
  
  // Check availability and create booking atomically
  // Update ticket count within same transaction
});
```

### Key Features
- **Row-Level Locking**: `FOR UPDATE` prevents concurrent modifications
- **Atomic Operations**: All booking logic within single transaction
- **Immediate Failure**: Clear error messages when tickets unavailable
- **Test Coverage**: Automated tests prove concurrency safety

## Monorepo Architecture Decisions

### Package Structure
```
packages/
  database/     # Shared database schema and pricing engine
  ui/          # Reusable UI components
apps/
  api/         # NestJS backend with all endpoints
  web/         # Next.js frontend with App Router
```

### Benefits
- **Code Sharing**: Database logic shared between backend and tests
- **Type Safety**: Shared TypeScript types across packages
- **Independent Deployment**: Each app can be deployed separately
- **Unified Tooling**: Single linting, testing, and build configuration

### Trade-offs Made
- **Complexity**: More setup than single-repo approach
- **Dependencies**: Careful management of workspace dependencies
- **Build Order**: Database package must build before API

## API Design

### RESTful Endpoints
- `GET /events` - List events with current pricing
- `GET /events/:id` - Event details with price breakdown
- `POST /bookings` - Create booking with concurrency control
- `GET /analytics/events/:id` - Event metrics and analytics
- `POST /seed` - Development seeding endpoint

### Error Handling
- Consistent error responses with proper HTTP status codes
- Detailed error messages for debugging
- Validation using class-validator decorators

## Frontend Architecture

### Next.js App Router
- **Server Components**: For data fetching and SEO
- **Client Components**: For interactive forms and real-time updates
- **Server Actions**: For form submissions (future enhancement)

### Key Pages
- **Events List**: Real-time pricing display with availability
- **Event Detail**: Price breakdown showing all rule adjustments
- **Booking Form**: Real-time price updates and validation
- **My Bookings**: Track price changes over time

### State Management
- Minimal client-side state using React hooks
- Server-side data fetching for consistency
- Real-time price polling every 30 seconds

## Testing Strategy

### Unit Tests
- **Pricing Engine**: Test each rule independently and combined
- **Floor/Ceiling**: Verify price constraints work correctly
- **Edge Cases**: Handle zero inventory, past events, etc.

### Integration Tests
- **Booking Flow**: End-to-end booking process
- **API Endpoints**: Request/response validation
- **Database Operations**: Transaction handling

### Concurrency Tests (Critical)
- **Race Conditions**: Multiple simultaneous bookings
- **Overselling Prevention**: Automated test with 2 users, 1 ticket
- **Transaction Safety**: Verify atomic operations

## Performance Considerations

### Database Optimization
- **Indexes**: On event_id, user_email, booking_timestamp
- **Connection Pooling**: Efficient database connections
- **Query Optimization**: Minimal queries per request

### Caching Strategy
- **Price Caching**: Could implement Redis for frequently accessed prices
- **Event Caching**: Cache event details with TTL
- **CDN**: For static assets and images

## Security Measures

### Input Validation
- **Email Validation**: Proper email format checking
- **Quantity Limits**: Prevent excessive ticket purchases
- **SQL Injection**: Parameterized queries with Drizzle ORM

### Rate Limiting (Future)
- **API Rate Limits**: Prevent abuse of pricing endpoints
- **Booking Limits**: Per-user booking restrictions

## What I Would Improve with More Time

### Enhanced Features
1. **Real-time Updates**: WebSocket connections for live price updates
2. **Advanced Analytics**: Revenue forecasting and demand prediction
3. **A/B Testing**: Different pricing strategies for optimization
4. **Caching Layer**: Redis for improved performance
5. **Monitoring**: Application performance and error tracking

### Technical Improvements
1. **Database Migrations**: Proper migration system for schema changes
2. **API Versioning**: Versioned API endpoints for backward compatibility
3. **Authentication**: JWT-based user authentication system
4. **Payment Integration**: Stripe integration for real payments
5. **Email Notifications**: Booking confirmations and updates

### Scalability Enhancements
1. **Microservices**: Split pricing engine into separate service
2. **Event Sourcing**: Track all pricing changes for audit trail
3. **Queue System**: Background processing for heavy operations
4. **Load Balancing**: Multiple API instances for high availability

## Conclusion

The dynamic pricing system successfully implements complex business logic while maintaining code quality and testability. The concurrency control solution ensures data integrity, and the monorepo architecture provides excellent developer experience. The system is production-ready with comprehensive testing and clear documentation.







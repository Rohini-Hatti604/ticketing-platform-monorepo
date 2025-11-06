# Dynamic Ticketing Platform

A sophisticated event ticketing platform with intelligent dynamic pricing algorithms. Ticket prices automatically adjust based on time until event, booking velocity, and remaining inventory.

## 🚀 Features

- **Dynamic Pricing Engine**: Three-rule pricing system (time, demand, inventory)
- **Concurrency Control**: Prevents overselling with database transactions
- **Real-time Updates**: Live pricing and availability tracking
- **Comprehensive Testing**: Unit, integration, and concurrency tests
- **Modern Stack**: NestJS, Next.js 15, PostgreSQL, Drizzle ORM

## 📋 Prerequisites

- **Node.js**: >= 18.0.0
- **PostgreSQL**: >= 13.0
- **pnpm**: >= 9.0.0 (recommended package manager)

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ticketing-platform-monorepo
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your database credentials
   ```

4. **Set up the database**
   ```bash
   # Create PostgreSQL database
   createdb ticketing_platform
   
   # Run database migrations
   cd packages/database
   pnpm db:push
   ```

5. **Seed the database**
   ```bash
   # Option 1: Using the API endpoint
   curl -X POST http://localhost:3001/seed
   
   # Option 2: Using the database package
   cd packages/database
   pnpm db:seed
   ```

## 🏃‍♂️ Running the Application

### Development Mode

1. **Start the API server**
   ```bash
   cd apps/api
   pnpm dev
   # API will be available at http://localhost:3001
   ```

2. **Start the web application**
   ```bash
   cd apps/web
   pnpm dev
   # Web app will be available at http://localhost:3000
   ```

3. **Or run both simultaneously**
   ```bash
   # From the root directory
   pnpm dev
   ```

### Production Mode

1. **Build all packages**
   ```bash
   pnpm build
   ```

2. **Start the API server**
   ```bash
   cd apps/api
   pnpm start
   ```

3. **Start the web application**
   ```bash
   cd apps/web
   pnpm start
   ```

## 🧪 Testing

### Run All Tests
```bash
pnpm test
```

### Run API Tests
```bash
cd apps/api
pnpm test
```

### Run Concurrency Tests
```bash
cd apps/api
pnpm test -- --testNamePattern="Concurrent Bookings"
```

### Test Coverage
```bash
cd apps/api
pnpm test -- --coverage
```

## 📊 API Endpoints

### Events
- `GET /events` - List all events with current pricing
- `GET /events/:id` - Get event details with price breakdown
- `POST /events` - Create new event (admin only)

### Bookings
- `POST /bookings` - Book tickets with concurrency control
- `GET /bookings?eventId=:id` - List bookings for an event
- `GET /bookings?userEmail=:email` - List user's bookings

### Analytics
- `GET /analytics/events/:id` - Event metrics and revenue
- `GET /analytics/summary` - System-wide analytics

### Development
- `POST /seed` - Seed database with sample events

## 🎯 Dynamic Pricing Rules

### Time-Based Pricing
- **30+ days**: Base price
- **7-30 days**: +10% to +20%
- **1-7 days**: +20% to +50%
- **Tomorrow**: +50%

### Demand-Based Pricing
- **High velocity**: +15% when >10 bookings/hour
- **Medium velocity**: +10% when >5 bookings/hour
- **Low velocity**: No adjustment

### Inventory-Based Pricing
- **<20% remaining**: +25%
- **<10% remaining**: +50%
- **<5% remaining**: +100%

## 🔒 Concurrency Control

The system prevents overselling through:

1. **Database Transactions**: All booking operations are atomic
2. **Row-Level Locking**: `FOR UPDATE` prevents concurrent modifications
3. **Immediate Validation**: Check availability before processing
4. **Clear Error Messages**: Users get immediate feedback

## 📁 Project Structure

```
ticketing-platform-monorepo/
├── apps/
│   ├── api/                 # NestJS backend
│   │   ├── src/
│   │   │   ├── events/     # Events module
│   │   │   ├── bookings/   # Bookings module
│   │   │   ├── analytics/  # Analytics module
│   │   │   └── database/   # Database service
│   │   └── test/           # API tests
│   └── web/                # Next.js frontend
│       └── app/
│           ├── events/     # Event pages
│           ├── bookings/   # Booking pages
│           └── my-bookings/ # User bookings
├── packages/
│   ├── database/           # Database schema & pricing engine
│   └── ui/                 # Shared UI components
└── docs/                   # Documentation
```

## 🌐 Frontend Pages

- **`/`** - Home page with navigation
- **`/events`** - Browse all events with real-time pricing
- **`/events/[id]`** - Event details with booking form
- **`/bookings/success`** - Booking confirmation
- **`/my-bookings`** - User's booking history
- **`/seed`** - Development database seeding

## 🔧 Environment Variables

```bash
# Database
DATABASE_URL=postgresql://username:password@localhost:5432/ticketing_platform

# API Configuration
PORT=3001
FRONTEND_URL=http://localhost:3000

# Pricing Engine (optional)
TIME_BASED_WEIGHT=0.4
DEMAND_BASED_WEIGHT=0.3
INVENTORY_BASED_WEIGHT=0.3

# Admin (optional)
ADMIN_API_KEY=your-secret-key
```

## 🚀 Deployment

### Docker (Recommended)
```bash
# Build and run with Docker Compose
docker-compose up -d
```

### Manual Deployment
1. Set up PostgreSQL database
2. Configure environment variables
3. Run database migrations
4. Build and start applications
5. Set up reverse proxy (nginx)

## 📈 Monitoring

### Key Metrics
- **Booking Success Rate**: % of successful bookings
- **Price Accuracy**: Current vs. calculated prices
- **Concurrency Issues**: Failed bookings due to overselling
- **API Performance**: Response times and error rates

### Logs
- **Application Logs**: API requests and responses
- **Database Logs**: Query performance and errors
- **Pricing Logs**: Price calculation details

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For questions or issues:
1. Check the documentation
2. Review existing issues
3. Create a new issue with detailed information
4. Contact the development team

## 🎉 Acknowledgments

- Built with [NestJS](https://nestjs.com/) and [Next.js](https://nextjs.org/)
- Database powered by [PostgreSQL](https://postgresql.org/) and [Drizzle ORM](https://orm.drizzle.team/)
- Styled with [Tailwind CSS](https://tailwindcss.com/)
- Monorepo managed with [Turborepo](https://turbo.build/)
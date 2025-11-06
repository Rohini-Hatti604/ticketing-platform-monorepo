# Running with Docker

This guide explains how to run the entire application stack using Docker Compose.

## Quick Start

### Option 1: Production Mode (Recommended for first time)

```bash
# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down
```

This will:
- Start PostgreSQL database
- Build and start the API server
- Build and start the web application
- Automatically run database migrations

### Option 2: Development Mode (Hot Reload)

```bash
# Build and start all services in development mode
docker-compose -f docker-compose.dev.yml up -d

# View logs
docker-compose -f docker-compose.dev.yml logs -f

# Stop all services
docker-compose -f docker-compose.dev.yml down
```

## Services

Once started, you can access:

- **Web Application**: http://localhost:3000
- **API Server**: http://localhost:3001
- **PostgreSQL**: localhost:5432
  - Username: `postgres`
  - Password: `password`
  - Database: `ticketing_platform`

## Database Setup

The database schema is automatically pushed when the API container starts. If you need to manually run migrations:

```bash
# Enter the API container
docker-compose exec api sh

# Run database migrations
cd /app/packages/database
pnpm db:push

# Or seed the database
pnpm db:seed
```

## Seed the Database

You can seed the database using the API endpoint:

```bash
curl -X POST http://localhost:3001/seed
```

Or via the web interface at http://localhost:3000/seed

## Troubleshooting

### Reset Everything

```bash
# Stop and remove all containers, volumes, and networks
docker-compose down -v

# Rebuild and start
docker-compose up -d --build
```

### View Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f api
docker-compose logs -f postgres
docker-compose logs -f web
```

### Database Connection Issues

If you see database connection errors:

1. Check PostgreSQL is healthy:
   ```bash
   docker-compose ps postgres
   ```

2. Wait for PostgreSQL to be ready (it has a healthcheck)

3. Check the DATABASE_URL in the API container:
   ```bash
   docker-compose exec api printenv DATABASE_URL
   ```

### Rebuild After Code Changes

```bash
# Rebuild specific service
docker-compose build api
docker-compose up -d api

# Or rebuild everything
docker-compose up -d --build
```






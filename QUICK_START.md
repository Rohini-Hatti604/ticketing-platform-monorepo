# Quick Start Guide

## Option 1: Run with Docker (Recommended)

### Prerequisites
- Docker Desktop must be running

### Steps

1. **Start Docker Desktop** (if not already running)

2. **Start all services:**
   ```bash
   docker-compose up -d --build
   ```

3. **Check logs:**
   ```bash
   docker-compose logs -f
   ```

4. **Access the application:**
   - Web app: http://localhost:3000
   - API: http://localhost:3001

5. **Seed the database:**
   - Visit http://localhost:3000/seed and click "Seed Database"
   - Or: `curl -X POST http://localhost:3001/seed`

---

## Option 2: Run Locally (Without Docker)

### Prerequisites
- PostgreSQL installed and running on port 5432
- Node.js >= 18
- pnpm >= 9.0.0

### Steps

1. **Create database:**
   ```bash
   createdb ticketing_platform
   ```

2. **Create `.env` file** (already done, but verify it has):
   ```env
   DATABASE_URL=postgresql://postgres:password@localhost:5432/ticketing_platform
   PORT=3001
   FRONTEND_URL=http://localhost:3000
   ```

3. **Setup database schema:**
   ```bash
   cd packages/database
   pnpm db:push
   cd ../..
   ```

4. **Start the application:**
   ```bash
   pnpm dev
   ```

5. **Seed the database:**
   - Visit http://localhost:3000/seed
   - Or: `curl -X POST http://localhost:3001/seed`

---

## Troubleshooting

### Docker Issues
- Make sure Docker Desktop is running
- Restart Docker Desktop if you see connection errors

### Database Connection Issues
- Verify PostgreSQL is running: `docker-compose ps postgres` (Docker) or `pg_isready` (local)
- Check `.env` file has correct `DATABASE_URL`
- For Docker: Use `postgres` as hostname
- For local: Use `localhost` as hostname

### View Logs
```bash
# Docker
docker-compose logs -f api
docker-compose logs -f web

# Local
# Check terminal where pnpm dev is running
```

### Stop Services
```bash
# Docker
docker-compose down

# Local
Ctrl+C in terminal
```






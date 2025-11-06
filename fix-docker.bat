@echo off
echo 🚀 Fixing Docker Issues for Ticketing Platform...

REM Stop any running containers
echo 📦 Stopping existing containers...
docker-compose down 2>nul

REM Clean up Docker system
echo 🧹 Cleaning Docker system...
docker system prune -f
docker volume prune -f

REM Remove any existing images
echo 🗑️ Removing old images...
docker rmi ticketing-platform-monorepo-api 2>nul
docker rmi ticketing-platform-monorepo-web 2>nul

REM Build and start services
echo 🔨 Building and starting services...
docker-compose up -d --build

REM Wait for services to be ready
echo ⏳ Waiting for services to start...
timeout /t 30 /nobreak >nul

REM Check if services are running
echo ✅ Checking service status...
docker-compose ps

REM Seed the database
echo 🌱 Seeding database...
timeout /t 10 /nobreak >nul
curl -X POST http://localhost:3001/seed 2>nul || echo API not ready yet, try manually later

echo 🎉 Docker setup complete!
echo 📱 Web App: http://localhost:3000
echo 🔌 API: http://localhost:3001
echo 🗄️ Database: localhost:5432
pause







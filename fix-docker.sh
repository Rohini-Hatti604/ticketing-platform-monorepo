#!/bin/bash

echo "🚀 Fixing Docker Issues for Ticketing Platform..."

# Stop any running containers
echo "📦 Stopping existing containers..."
docker-compose down 2>/dev/null || true

# Clean up Docker system
echo "🧹 Cleaning Docker system..."
docker system prune -f
docker volume prune -f

# Remove any existing images
echo "🗑️ Removing old images..."
docker rmi ticketing-platform-monorepo-api 2>/dev/null || true
docker rmi ticketing-platform-monorepo-web 2>/dev/null || true

# Build and start services
echo "🔨 Building and starting services..."
docker-compose up -d --build

# Wait for services to be ready
echo "⏳ Waiting for services to start..."
sleep 30

# Check if services are running
echo "✅ Checking service status..."
docker-compose ps

# Seed the database
echo "🌱 Seeding database..."
sleep 10
curl -X POST http://localhost:3001/seed || echo "API not ready yet, try manually later"

echo "🎉 Docker setup complete!"
echo "📱 Web App: http://localhost:3000"
echo "🔌 API: http://localhost:3001"
echo "🗄️ Database: localhost:5432"







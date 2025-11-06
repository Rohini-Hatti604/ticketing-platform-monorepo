#!/bin/bash

echo "🚀 Setting up Dynamic Ticketing Platform..."

# Check if pnpm is installed
if ! command -v pnpm &> /dev/null; then
    echo "❌ pnpm is not installed. Please install it first:"
    echo "npm install -g pnpm@9.0.0"
    exit 1
fi

# Check if PostgreSQL is running
if ! pg_isready -q; then
    echo "❌ PostgreSQL is not running. Please start it first:"
    echo "Windows: net start postgresql"
    echo "macOS: brew services start postgresql"
    echo "Linux: sudo systemctl start postgresql"
    exit 1
fi

# Install dependencies
echo "📦 Installing dependencies..."
pnpm install

# Create database
echo "🗄️ Creating database..."
createdb ticketing_platform || echo "Database might already exist"

# Set up database schema
echo "🔧 Setting up database schema..."
cd packages/database
pnpm db:push
cd ../..

# Copy environment file
echo "⚙️ Setting up environment..."
cp env.example .env
echo "✅ Please edit .env file with your database credentials"

echo "🎉 Setup complete! Next steps:"
echo "1. Edit .env file with your database credentials"
echo "2. Run: pnpm dev"
echo "3. Visit: http://localhost:3000"
echo "4. Click 'Seed Database' to populate with sample data"







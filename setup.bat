@echo off
echo 🚀 Setting up Dynamic Ticketing Platform...

REM Check if pnpm is installed
where pnpm >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ pnpm is not installed. Please install it first:
    echo npm install -g pnpm@9.0.0
    pause
    exit /b 1
)

REM Install dependencies
echo 📦 Installing dependencies...
pnpm install

REM Create database
echo 🗄️ Creating database...
createdb ticketing_platform
if %errorlevel% neq 0 (
    echo Database might already exist, continuing...
)

REM Set up database schema
echo 🔧 Setting up database schema...
cd packages\database
pnpm db:push
cd ..\..

REM Copy environment file
echo ⚙️ Setting up environment...
copy env.example .env
echo ✅ Please edit .env file with your database credentials

echo 🎉 Setup complete! Next steps:
echo 1. Edit .env file with your database credentials
echo 2. Run: pnpm dev
echo 3. Visit: http://localhost:3000
echo 4. Click 'Seed Database' to populate with sample data
pause







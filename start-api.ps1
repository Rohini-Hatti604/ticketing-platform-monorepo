Write-Host "Starting Ticketing Platform API..." -ForegroundColor Cyan
Write-Host ""

# Check .env file
if (-not (Test-Path ".env")) {
    Write-Host " .env file not found!" -ForegroundColor Red
    Write-Host "Copy env.example to .env and configure DATABASE_URL" -ForegroundColor Yellow
    exit 1
}

# Check PostgreSQL
$pgStatus = docker ps --filter "name=postgres" --format "{{.Status}}" 2>&1
if ($pgStatus -notlike "*Up*") {
    Write-Host "  PostgreSQL container might not be running" -ForegroundColor Yellow
    Write-Host "Run: docker-compose up -d postgres" -ForegroundColor Cyan
}

Write-Host " Starting API..."
Write-Host ""
pnpm dev

# Script to start Docker Desktop and verify it's running

Write-Host "Starting Docker Desktop..." -ForegroundColor Yellow

# Try to start Docker Desktop
$dockerPath = "C:\Program Files\Docker\Docker\Docker Desktop.exe"
if (Test-Path $dockerPath) {
    Start-Process $dockerPath
    Write-Host "Docker Desktop is starting. Please wait..." -ForegroundColor Yellow
    Write-Host "Wait for the Docker icon in the system tray to stop animating." -ForegroundColor Yellow
} else {
    Write-Host "Docker Desktop not found at: $dockerPath" -ForegroundColor Red
    Write-Host "Please start Docker Desktop manually from the Start menu." -ForegroundColor Red
}

# Wait and check if Docker is ready
Write-Host "`nWaiting for Docker to be ready..." -ForegroundColor Yellow
$maxAttempts = 30
$attempt = 0

while ($attempt -lt $maxAttempts) {
    Start-Sleep -Seconds 2
    $attempt++
    
    try {
        $result = docker ps 2>&1
        if ($LASTEXITCODE -eq 0) {
            Write-Host "✅ Docker is now running!" -ForegroundColor Green
            docker ps
            break
        }
    } catch {
        # Continue waiting
    }
    
    Write-Host "." -NoNewline
}

if ($attempt -ge $maxAttempts) {
    Write-Host "`n❌ Docker did not start in time. Please check Docker Desktop manually." -ForegroundColor Red
    Write-Host "Make sure Docker Desktop is fully started before running docker-compose." -ForegroundColor Yellow
}




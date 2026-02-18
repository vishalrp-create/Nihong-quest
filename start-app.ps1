# Nihongo Quest Launcher
# ----------------------

Write-Host "🔍 Checking system status..."

# 1. Check Docker
docker info > $null 2>&1
if (-not $?) {
    Write-Host "❌ Docker is not running!" -ForegroundColor Red
    Write-Host "   Please open 'Docker Desktop' from your Start Menu."
    Write-Host "   Wait for the whale icon to stop animating, then run this script again."
    exit 1
} else {
    Write-Host "✅ Docker is running." -ForegroundColor Green
}

# 2. Start Database
Write-Host "🐳 Starting Database Container..."
docker compose up -d
if (-not $?) {
    Write-Host "❌ Failed to start database." -ForegroundColor Red
    exit 1
}

# 3. Setup Data (Migrate & Seed)
Write-Host "🌱 Initializing Database..."
npm run setup

# 4. Start App
Write-Host "🚀 Starting Nihongo Quest..."
npm run dev

# Village Marketplace Development Startup Script
# This script starts both frontend and backend services for development

Write-Host "🏛️ VILLAGE MARKETPLACE - DEVELOPMENT STARTUP" -ForegroundColor Yellow -BackgroundColor DarkBlue
Write-Host ""

# Function to check if port is in use
function Test-Port {
    param([int]$Port)
    try {
        $connection = New-Object System.Net.Sockets.TcpClient("localhost", $Port)
        $connection.Close()
        return $true
    }
    catch {
        return $false
    }
}

# Function to stop processes on specific ports
function Stop-ProcessOnPort {
    param([int]$Port)
    $processes = netstat -ano | findstr ":$Port"
    if ($processes) {
        $processIds = $processes | ForEach-Object { ($_ -split '\s+')[-1] } | Sort-Object -Unique
        foreach ($pid in $processIds) {
            if ($pid -ne "0" -and $pid -match '^\d+$') {
                try {
                    Stop-Process -Id $pid -Force -ErrorAction SilentlyContinue
                    Write-Host "✅ Stopped process $pid on port $Port" -ForegroundColor Green
                }
                catch {
                    Write-Host "⚠️ Could not stop process $pid" -ForegroundColor Yellow
                }
            }
        }
    }
}

# Stop any existing processes
Write-Host "🔄 Cleaning up existing processes..." -ForegroundColor Cyan
Stop-ProcessOnPort 3001
Stop-ProcessOnPort 5173
Start-Sleep -Seconds 2

# Check if Node.js is installed
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Node.js is not installed or not in PATH" -ForegroundColor Red
    Write-Host "Please install Node.js from https://nodejs.org/" -ForegroundColor Yellow
    exit 1
}

# Check Node version
$nodeVersion = node --version
Write-Host "📦 Node.js version: $nodeVersion" -ForegroundColor Green

# Check if npm is available
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
    Write-Host "❌ npm is not available" -ForegroundColor Red
    exit 1
}

# Start Backend Server
Write-Host "🔧 Starting Backend API Server..." -ForegroundColor Cyan
try {
    $backendPath = "E:/COLLEGE NOTES/MY PROJECTS/GEN AI HACKATHON/3 am club/village-marketplace/api"
    if (-not (Test-Path $backendPath)) {
        Write-Host "❌ Backend directory not found: $backendPath" -ForegroundColor Red
        exit 1
    }
    
    # Check if dependencies are installed
    if (-not (Test-Path "$backendPath/node_modules")) {
        Write-Host "📦 Installing backend dependencies..." -ForegroundColor Yellow
        Set-Location $backendPath
        npm install
    }
    
    # Start backend in a new PowerShell window
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$backendPath'; Write-Host '🔧 Backend API Server Starting...' -ForegroundColor Green; npm run dev"
    Write-Host "✅ Backend server starting on http://localhost:3001" -ForegroundColor Green
}
catch {
    Write-Host "❌ Failed to start backend server: $_" -ForegroundColor Red
    exit 1
}

# Wait for backend to start
Write-Host "⏳ Waiting for backend to initialize..." -ForegroundColor Yellow
Start-Sleep -Seconds 5

# Test backend connection
$backendReady = $false
for ($i = 1; $i -le 10; $i++) {
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:3001/health" -UseBasicParsing -TimeoutSec 5 -ErrorAction SilentlyContinue
        if ($response.StatusCode -eq 200) {
            $backendReady = $true
            Write-Host "✅ Backend API is ready!" -ForegroundColor Green
            break
        }
    }
    catch {
        Write-Host "⏳ Backend not ready yet, attempt $i/10..." -ForegroundColor Yellow
        Start-Sleep -Seconds 2
    }
}

if (-not $backendReady) {
    Write-Host "⚠️ Backend may not be fully ready, but continuing..." -ForegroundColor Yellow
}

# Start Frontend Server
Write-Host "🌐 Starting Frontend Development Server..." -ForegroundColor Cyan
try {
    $frontendPath = "E:/COLLEGE NOTES/MY PROJECTS/GEN AI HACKATHON/3 am club/village-marketplace/web"
    if (-not (Test-Path $frontendPath)) {
        Write-Host "❌ Frontend directory not found: $frontendPath" -ForegroundColor Red
        exit 1
    }
    
    # Check if dependencies are installed
    if (-not (Test-Path "$frontendPath/node_modules")) {
        Write-Host "📦 Installing frontend dependencies..." -ForegroundColor Yellow
        Set-Location $frontendPath
        npm install
    }
    
    # Start frontend in a new PowerShell window
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$frontendPath'; Write-Host '🌐 Frontend Development Server Starting...' -ForegroundColor Cyan; npm run dev"
    Write-Host "✅ Frontend server starting on http://localhost:5173" -ForegroundColor Green
}
catch {
    Write-Host "❌ Failed to start frontend server: $_" -ForegroundColor Red
}

# Wait for frontend to start
Start-Sleep -Seconds 8

# Open browser
Write-Host "🌐 Opening browser..." -ForegroundColor Cyan
Start-Process "http://localhost:5173"

# Display status
Write-Host ""
Write-Host "🎉 VILLAGE MARKETPLACE DEVELOPMENT ENVIRONMENT READY!" -ForegroundColor Green -BackgroundColor DarkGreen
Write-Host ""
Write-Host "📊 Services Status:" -ForegroundColor Yellow
Write-Host "  🔧 Backend API:  http://localhost:3001" -ForegroundColor Cyan
Write-Host "  🌐 Frontend App: http://localhost:5173" -ForegroundColor Cyan
Write-Host ""
Write-Host "📋 Available Endpoints:" -ForegroundColor Yellow
Write-Host "  • Health Check:    http://localhost:3001/health" -ForegroundColor White
Write-Host "  • Languages:       http://localhost:3001/api/languages" -ForegroundColor White
Write-Host "  • API Docs:        http://localhost:3001/" -ForegroundColor White
Write-Host ""
Write-Host "🛑 To stop servers: Close the PowerShell windows or use Ctrl+C" -ForegroundColor Yellow
Write-Host ""
Write-Host "💡 Happy coding! 🏛️✨" -ForegroundColor Green
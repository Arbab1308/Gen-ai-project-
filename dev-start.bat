@echo off
echo Starting Village Marketplace Development Stack...
echo.

REM Check if Docker is running
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Docker is not running. Please start Docker Desktop and try again.
    pause
    exit /b 1
)

REM Check if .env.dev exists
if not exist ".env.dev" (
    echo ERROR: .env.dev file not found. Please create it from the template.
    echo Copy .env.dev and update with your configuration.
    pause
    exit /b 1
)

echo Pulling latest images...
docker compose pull

echo.
echo Building and starting services...
docker compose up --build -d

echo.
echo Waiting for services to start...
timeout /t 10 /nobreak >nul

echo.
echo Checking service health...
echo MongoDB: http://localhost:27017
echo Redis: http://localhost:6379
echo MinIO Console: http://localhost:9001 (admin:minioadmin/minioadmin)
echo RabbitMQ Management: http://localhost:15672 (guest/guest)
echo FAISS Service: http://localhost:5001/health
echo Gen Service: http://localhost:5003/health
echo Image Processor: http://localhost:5002/health
echo API Service: http://localhost:4000/health
echo Web Frontend: http://localhost:3000

echo.
echo Development stack started successfully!
echo.
echo Useful commands:
echo   docker compose logs -f          : View all logs
echo   docker compose logs -f api      : View API logs
echo   docker compose stop             : Stop all services
echo   docker compose down             : Stop and remove containers
echo   docker compose ps               : Show running services
echo.

REM Check if any service failed to start
docker compose ps --format "table {{.Name}}\t{{.Status}}" | findstr "Exit\|unhealthy" >nul
if %errorlevel% eqs 0 (
    echo WARNING: Some services may have failed to start. Check logs with:
    echo docker compose logs
    echo.
)

pause
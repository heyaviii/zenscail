@echo off
setlocal

cd /d "%~dp0"

echo Starting ZenScail...
echo.

echo [1/3] Checking backend dependencies...
if not exist "backend\node_modules" (
    echo Installing backend dependencies...
    cd backend
    call npm install
    cd ..
)

echo [2/3] Checking frontend dependencies...
if not exist "frontend\node_modules" (
    echo Installing frontend dependencies...
    cd frontend
    call npm install
    cd ..
)

echo [3/3] Starting backend and frontend...

start "ZenScail Backend" /D "%~dp0backend" cmd /k "npm run dev"
start "ZenScail Frontend" /D "%~dp0frontend" cmd /k "npm run dev"

echo.
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:5173
if exist "backend\.env" (
    echo.
    echo Environment file found: backend\.env
) else (
    echo.
    echo WARNING: backend\.env is missing.
    echo Copy backend\.env.example to backend\.env before using database or AI features.
)

echo.
start "" "http://localhost:5173"

endlocal

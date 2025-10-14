@echo off
echo ========================================
echo Starting Traffic Analysis System
echo ========================================
echo.

echo Step 1: Starting Backend Server...
start "Traffic Monitor Server" cmd /k "cd server && npm install && npm start"

timeout /t 3 /nobreak > nul

echo.
echo Step 2: Starting Frontend Application...
start "Traffic Analysis Frontend" cmd /k "npm run dev"

echo.
echo ========================================
echo System Started!
echo ========================================
echo.
echo Backend Server: http://localhost:3001
echo Frontend App: http://localhost:5173
echo.
echo Two terminal windows have been opened.
echo Close them to stop the services.
echo.
pause

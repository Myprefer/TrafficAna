@echo off
echo ========================================
echo Starting Traffic Monitor Backend Server
echo ========================================
echo.

cd server

if not exist node_modules (
    echo Installing dependencies...
    call npm install
    echo.
)

echo Starting server on port 3001...
echo WebSocket: ws://localhost:3001
echo REST API: http://localhost:3001
echo.
echo Press Ctrl+C to stop the server
echo.

call npm start

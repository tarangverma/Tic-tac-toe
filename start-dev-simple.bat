@echo off
echo Starting Tic-Tac-Toe in SIMPLE MODE (without MongoDB/Redis)...
echo.
echo This mode uses in-memory storage for testing purposes.
echo User accounts and game statistics will not persist.
echo.
echo Backend will run on: http://localhost:3001
echo Frontend will run on: http://localhost:5173
echo.
echo Press Ctrl+C to stop both servers
echo.

REM Update backend .env for simple mode
echo # Server Configuration > backend\.env.simple
echo PORT=3001 >> backend\.env.simple
echo NODE_ENV=development >> backend\.env.simple
echo. >> backend\.env.simple
echo # JWT Configuration >> backend\.env.simple
echo JWT_SECRET=dev-secret-key-change-in-production-12345 >> backend\.env.simple
echo JWT_EXPIRES_IN=7d >> backend\.env.simple
echo. >> backend\.env.simple
echo # MongoDB Configuration (will fallback to in-memory) >> backend\.env.simple
echo MONGODB_URI=mongodb://localhost:27017/tictactoe >> backend\.env.simple
echo. >> backend\.env.simple
echo # Redis Configuration (will fallback to in-memory) >> backend\.env.simple
echo REDIS_URL=redis://localhost:6379 >> backend\.env.simple
echo. >> backend\.env.simple
echo # CORS Configuration >> backend\.env.simple
echo FRONTEND_URL=http://localhost:5173 >> backend\.env.simple

copy backend\.env.simple backend\.env

npm run dev

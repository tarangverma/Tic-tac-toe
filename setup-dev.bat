@echo off
echo Setting up Tic-Tac-Toe development environment...
echo.

REM Create environment files
echo Creating environment files...

REM Backend environment
echo # Server Configuration > backend\.env
echo PORT=3001 >> backend\.env
echo NODE_ENV=development >> backend\.env
echo. >> backend\.env
echo # JWT Configuration >> backend\.env
echo JWT_SECRET=dev-secret-key-change-in-production-12345 >> backend\.env
echo JWT_EXPIRES_IN=7d >> backend\.env
echo. >> backend\.env
echo # MongoDB Configuration (using in-memory for development) >> backend\.env
echo MONGODB_URI=mongodb://localhost:27017/tictactoe >> backend\.env
echo. >> backend\.env
echo # Redis Configuration (using in-memory for development) >> backend\.env
echo REDIS_URL=redis://localhost:6379 >> backend\.env
echo. >> backend\.env
echo # CORS Configuration >> backend\.env
echo FRONTEND_URL=http://localhost:5173 >> backend\.env

REM Frontend environment
echo # API Configuration > frontend\.env
echo VITE_API_URL=http://localhost:3001 >> frontend\.env

echo Environment files created!
echo.

REM Install dependencies
echo Installing dependencies...
echo Installing backend dependencies...
cd backend
call npm install
cd ..

echo Installing frontend dependencies...
cd frontend
call npm install
cd ..

echo.
echo Setup complete!
echo.
echo To start the development servers:
echo   npm run dev
echo.
echo Or start them individually:
echo   Backend:  npm run dev:backend
echo   Frontend: npm run dev:frontend
echo.
echo Make sure MongoDB and Redis are running on your system!
pause

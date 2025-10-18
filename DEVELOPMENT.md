# Development Setup Guide

This guide will help you set up and run the Tic-Tac-Toe multiplayer game locally for development and testing.

## Prerequisites

Before starting, make sure you have the following installed:

1. **Node.js** (v18 or higher)
   - Download from: https://nodejs.org/
   - Verify installation: `node --version`

2. **MongoDB** (for user data and statistics)
   - **Option A - Local Installation:**
     - Download from: https://www.mongodb.com/try/download/community
     - Start MongoDB service: `mongod`
   - **Option B - MongoDB Atlas (Cloud):**
     - Create free account at: https://www.mongodb.com/atlas
     - Get connection string and update `MONGODB_URI` in backend/.env

3. **Redis** (for game sessions)
   - **Option A - Local Installation:**
     - Windows: Download from https://github.com/microsoftarchive/redis/releases
     - macOS: `brew install redis` then `redis-server`
     - Linux: `sudo apt-get install redis-server` then `redis-server`
   - **Option B - Redis Cloud:**
     - Create free account at: https://redis.com/try-free/
     - Get connection string and update `REDIS_URL` in backend/.env

## Quick Setup

### Windows Users
```bash
# Run the setup script
setup-dev.bat

# Start development servers
start-dev.bat
```

### macOS/Linux Users
```bash
# Make scripts executable
chmod +x setup-dev.sh start-dev.sh

# Run the setup script
./setup-dev.sh

# Start development servers
./start-dev.sh
```

### Manual Setup

If the scripts don't work, follow these manual steps:

1. **Install dependencies:**
```bash
# Install root dependencies
npm install

# Install backend dependencies
cd backend
npm install
cd ..

# Install frontend dependencies
cd frontend
npm install
cd ..
```

2. **Create environment files:**

Create `backend/.env`:
```env
PORT=3001
NODE_ENV=development
JWT_SECRET=dev-secret-key-change-in-production-12345
JWT_EXPIRES_IN=7d
MONGODB_URI=mongodb://localhost:27017/tictactoe
REDIS_URL=redis://localhost:6379
FRONTEND_URL=http://localhost:5173
```

Create `frontend/.env`:
```env
VITE_API_URL=http://localhost:3001
```

3. **Start the servers:**
```bash
# Start both servers simultaneously
npm run dev

# OR start them separately in different terminals:
# Terminal 1 - Backend
npm run dev:backend

# Terminal 2 - Frontend
npm run dev:frontend
```

## Testing the Application

### 1. Access the Application
- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:3001/api
- **Health Check:** http://localhost:3001/health

### 2. Test Authentication
1. **Guest Play:**
   - Go to http://localhost:5173/guest
   - Enter a username (3-15 characters)
   - Click "Start Playing"

2. **User Registration:**
   - Go to http://localhost:5173/register
   - Fill in username, email, password
   - Click "Create Account"

3. **User Login:**
   - Go to http://localhost:5173/login
   - Enter credentials
   - Click "Sign In"

### 3. Test Multiplayer Functionality

**Single Browser Testing (Simulate 2 Players):**
1. Open two browser windows/tabs
2. In first window: Login as Player 1 or use guest mode
3. In second window: Login as Player 2 or use different guest name
4. Both players click "Find Match"
5. Game should start automatically
6. Take turns making moves
7. Test forfeit functionality

**Multiple Browser Testing:**
1. Use different browsers (Chrome, Firefox, Edge)
2. Follow same steps as above
3. Test real-time synchronization

### 4. Test Features

**Game Features:**
- [x] Real-time move updates
- [x] Win/draw detection
- [x] Game forfeit
- [x] Reconnection to active games

**Authentication:**
- [x] User registration
- [x] User login
- [x] Guest play
- [x] Token validation

**Leaderboard:**
- [x] View rankings
- [x] Sort by different criteria
- [x] User statistics

## Development Commands

```bash
# Start both servers
npm run dev

# Start backend only
npm run dev:backend

# Start frontend only  
npm run dev:frontend

# Install all dependencies
npm run install:all

# Build frontend for production
npm run build

# Start production server
npm start
```

## Troubleshooting

### Common Issues

1. **"pm run dev" command not found**
   - Use `npm run dev` instead of `pm run dev`

2. **MongoDB connection error**
   - Make sure MongoDB is running: `mongod`
   - Check connection string in `backend/.env`
   - For Atlas: Whitelist your IP address

3. **Redis connection error**
   - Make sure Redis is running: `redis-server`
   - Check connection string in `backend/.env`
   - App will run without Redis but with limited functionality

4. **Port already in use**
   - Backend (3001): Change `PORT` in `backend/.env`
   - Frontend (5173): Change port in `frontend/vite.config.ts`

5. **CORS errors**
   - Check `FRONTEND_URL` in `backend/.env`
   - Check `VITE_API_URL` in `frontend/.env`

### Debug Mode

Enable detailed logging:
```bash
# Backend with debug logs
cd backend
DEBUG=* npm run dev

# Check browser console for frontend logs
```

### Database Management

**MongoDB:**
```bash
# Connect to MongoDB shell
mongo

# Use the database
use tictactoe

# View users
db.users.find()

# Clear all users (for testing)
db.users.deleteMany({})
```

**Redis:**
```bash
# Connect to Redis CLI
redis-cli

# View all keys
keys *

# Clear all data (for testing)
flushall
```

## Testing Scenarios

### Scenario 1: Basic Gameplay
1. Two players join queue
2. Game starts automatically
3. Players take turns
4. Game ends with winner/draw
5. Statistics updated

### Scenario 2: Connection Issues
1. Player disconnects during game
2. Player reconnects
3. Game state restored
4. Continue playing

### Scenario 3: Edge Cases
1. Player forfeits game
2. Multiple simultaneous games
3. Queue with odd number of players
4. Invalid moves rejected

## Production Deployment

For production deployment, see the main README.md file for detailed instructions on deploying to various cloud providers.

## Need Help?

If you encounter issues:
1. Check the console logs (browser and terminal)
2. Verify all prerequisites are installed
3. Ensure MongoDB and Redis are running
4. Check environment variables
5. Try clearing browser cache and localStorage

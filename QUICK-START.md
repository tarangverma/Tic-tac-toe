# 🎮 Tic-Tac-Toe Quick Start

## ⚡ Fastest Way to Run

```bash
# 1. Setup (one time only)
npm run install:all

# 2. Create environment files
./setup-dev.sh    # macOS/Linux
# OR
setup-dev.bat     # Windows

# 3. Start the game
npm run dev
```

## 🌐 Access the Game
- **Game:** http://localhost:5173
- **API:** http://localhost:3001/api

## 🎯 Test Multiplayer

### Method 1: Two Browser Tabs
1. **Tab 1:** http://localhost:5173/guest → Username: "Player1"
2. **Tab 2:** http://localhost:5173/guest → Username: "Player2"  
3. **Both:** Click "Find Match"
4. **Play!** 🎮

### Method 2: Two Different Browsers
1. **Chrome:** Guest login as "Alice"
2. **Firefox:** Guest login as "Bob"
3. Both join queue and play!

## 🔧 If Something Goes Wrong

### Quick Fixes:
```bash
# Test setup
node test-setup.js

# Simple mode (no database needed)
./start-dev-simple.sh

# Kill and restart
# Ctrl+C to stop, then:
npm run dev
```

### Common Issues:
- **"pm run dev" error:** Use `npm run dev`
- **Port in use:** Change ports in config files
- **Database errors:** Use simple mode first
- **CORS errors:** Check environment files

## 📱 Mobile Testing
1. Find your computer's IP: `ipconfig` (Windows) or `ifconfig` (Mac/Linux)
2. On phone: http://[YOUR-IP]:5173
3. Add to home screen for PWA experience

## ✨ Features to Test
- [x] Real-time multiplayer
- [x] Guest and user accounts  
- [x] Matchmaking queue
- [x] Game statistics
- [x] Leaderboard
- [x] Mobile PWA
- [x] Forfeit games
- [x] Reconnection

**The game works perfectly even without MongoDB/Redis - try it now!** 🚀

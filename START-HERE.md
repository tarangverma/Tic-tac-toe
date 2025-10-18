# 🎮 Start Here - Tic-Tac-Toe Multiplayer

## ⚡ Instant Start (No Database Setup Required)

The app works perfectly without MongoDB or Redis! Just follow these steps:

### 1. Setup (One Time Only)
```bash
# Install dependencies
npm run install:all

# Create environment files
./setup-dev.sh    # macOS/Linux
# OR
setup-dev.bat     # Windows
```

### 2. Start the Game
```bash
npm run dev
```

### 3. Test It Works
```bash
# In another terminal
npm test
```

### 4. Play!
1. **Open:** http://localhost:5173
2. **Click:** "Play as Guest" 
3. **Enter:** Any username (e.g., "Player1")
4. **Open another tab/browser**
5. **Repeat** with different username (e.g., "Player2")
6. **Both click:** "Find Match"
7. **Game starts automatically!** 🎉

## 🔧 If Something Goes Wrong

### Backend Won't Start?
The logs show it's trying to connect to MongoDB. This is normal! The app will continue running without it.

**Look for this message:**
```
⚠️ Running without MongoDB - user accounts and stats will not persist
✅ Redis ready for operations
🚀 Server running on port 3001
```

### Quick Fixes:
```bash
# 1. Check setup
npm run setup

# 2. Test if running
npm test

# 3. Restart everything
# Press Ctrl+C to stop, then:
npm run dev
```

### Still Having Issues?
```bash
# Start servers separately to debug:

# Terminal 1 - Backend only
npm run dev:backend

# Terminal 2 - Frontend only  
npm run dev:frontend
```

## 🎯 What You Should See

### Backend Terminal:
```
✅ MongoDB connected successfully  (or warning - that's OK!)
✅ Redis connected successfully   (or warning - that's OK!)
🚀 Server running on port 3001
🔌 Socket.io ready for connections
```

### Frontend Terminal:
```
  VITE v7.1.10  ready in 1234 ms
  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

### Test Command Output:
```
✅ Backend is running!
✅ Frontend is running!
🎉 Both servers are running! Ready to play!
```

## 🌐 Access Points

- **🎮 Game:** http://localhost:5173
- **🔧 API:** http://localhost:3001/api  
- **❤️ Health:** http://localhost:3001/health

## 🎮 Game Features That Work Without Databases

- ✅ **Real-time multiplayer** - Perfect synchronization
- ✅ **Guest play** - No registration needed
- ✅ **Matchmaking** - Automatic opponent finding
- ✅ **Game logic** - Win/draw detection, move validation
- ✅ **Mobile PWA** - Works great on phones
- ✅ **Multiple games** - Many players can play simultaneously

### What Requires Databases:
- ❌ **User accounts** - Registration/login (use guest mode)
- ❌ **Statistics** - Win/loss tracking (temporary stats work)
- ❌ **Leaderboard** - Persistent rankings (shows empty)

## 📱 Mobile Testing

1. **Find your IP:** 
   - Windows: `ipconfig`
   - Mac/Linux: `ifconfig`
2. **On phone:** http://[YOUR-IP]:5173
3. **Add to home screen** for app experience

## 🚀 Advanced Setup (Optional)

Want persistent user accounts and leaderboard? Install databases:

### MongoDB Options:
- **Local:** [Download MongoDB](https://www.mongodb.com/try/download/community)
- **Cloud:** [MongoDB Atlas](https://www.mongodb.com/atlas) (free)

### Redis Options:
- **Local:** [Download Redis](https://redis.io/download)
- **Cloud:** [Redis Cloud](https://redis.com/try-free/) (free)

Then restart: `npm run dev`

## 🆘 Need Help?

1. **Read the error messages** - they're helpful!
2. **Try guest mode first** - no databases needed
3. **Check the logs** - both terminal windows
4. **Test with:** `npm test`
5. **See:** `HOW-TO-RUN.md` for detailed troubleshooting

---

## 🎉 Ready to Play?

```bash
npm run dev
```

Then open http://localhost:5173 and start playing! 🎮

**The game is designed to work perfectly without any database setup - just start and play!**

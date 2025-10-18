# How to Run Tic-Tac-Toe Locally

## 🚀 Quick Start (Recommended)

### Windows Users:
```bash
# 1. Setup (run once)
setup-dev.bat

# 2. Start the application
npm run dev
```

### macOS/Linux Users:
```bash
# 1. Setup (run once)
./setup-dev.sh

# 2. Start the application
npm run dev
```

## 📋 What You Need

### Required:
- **Node.js** (v18+) - [Download here](https://nodejs.org/)

### Optional (for full functionality):
- **MongoDB** - For user accounts and statistics
- **Redis** - For game sessions

## 🎮 Running Options

### Option 1: Full Setup (Recommended)
**With MongoDB and Redis for complete functionality**

1. **Install MongoDB:**
   - Local: [Download MongoDB](https://www.mongodb.com/try/download/community)
   - Cloud: [MongoDB Atlas](https://www.mongodb.com/atlas) (free tier)

2. **Install Redis:**
   - Windows: [Download Redis](https://github.com/microsoftarchive/redis/releases)
   - macOS: `brew install redis`
   - Linux: `sudo apt-get install redis-server`
   - Cloud: [Redis Cloud](https://redis.com/try-free/) (free tier)

3. **Start services:**
   ```bash
   # Start MongoDB (if local)
   mongod
   
   # Start Redis (if local)
   redis-server
   ```

4. **Run the app:**
   ```bash
   npm run dev
   ```

### Option 2: Simple Mode (No Database Setup)
**Uses in-memory storage - perfect for testing**

```bash
# Windows
start-dev-simple.bat

# macOS/Linux
./start-dev-simple.sh
```

**Note:** In simple mode:
- ✅ Game functionality works perfectly
- ✅ Guest play works
- ❌ User accounts won't persist
- ❌ Statistics won't be saved
- ❌ Leaderboard will be empty

### Option 3: Manual Commands

```bash
# Start both servers
npm run dev

# OR start separately:
# Terminal 1 - Backend
npm run dev:backend

# Terminal 2 - Frontend  
npm run dev:frontend
```

## 🌐 Access Points

Once running, you can access:

- **🎮 Game:** http://localhost:5173
- **🔧 API:** http://localhost:3001/api
- **❤️ Health:** http://localhost:3001/health

## 🧪 Testing the Game

### Single Computer Testing:
1. Open **two browser windows/tabs**
2. **Window 1:** Go to http://localhost:5173/guest → Enter "Player1"
3. **Window 2:** Go to http://localhost:5173/guest → Enter "Player2"
4. Both click **"Find Match"**
5. **Game starts automatically!** ✨

### Multi-Device Testing:
1. **Computer 1:** http://localhost:5173
2. **Phone:** http://[YOUR-IP]:5173 (replace with your computer's IP)
3. Both join queue and play!

## 🔧 Troubleshooting

### "pm run dev" not working?
Use `npm run dev` instead of `pm run dev`

### Port already in use?
```bash
# Kill processes on ports
# Windows
netstat -ano | findstr :3001
taskkill /PID [PID_NUMBER] /F

# macOS/Linux
lsof -ti:3001 | xargs kill -9
```

### Can't connect to MongoDB/Redis?
1. **Check if services are running**
2. **Use simple mode:** `./start-dev-simple.sh`
3. **Or use cloud services** (Atlas/Redis Cloud)

### CORS errors?
Check that `VITE_API_URL` in `frontend/.env` matches your backend URL

## 📱 Mobile Testing

The app is a PWA (Progressive Web App):

1. **Open on mobile browser:** http://[YOUR-IP]:5173
2. **Add to home screen** for app-like experience
3. **Works offline** after first load

## 🎯 Test Scenarios

### Basic Gameplay:
- [x] Two players join queue
- [x] Game starts automatically  
- [x] Real-time move updates
- [x] Win/draw detection
- [x] Game statistics (if using full setup)

### Advanced Testing:
- [x] Player disconnection/reconnection
- [x] Multiple simultaneous games
- [x] Forfeit functionality
- [x] Leaderboard updates

## 📊 Monitoring

### Check Logs:
```bash
# Backend logs
cd backend && npm run dev

# Frontend logs  
Open browser console (F12)
```

### Database Status:
```bash
# MongoDB
mongo
> show dbs
> use tictactoe
> db.users.find()

# Redis
redis-cli
> keys *
> get game:*
```

## 🚀 Production Deployment

For production deployment, see the main `README.md` for cloud deployment instructions.

---

## 🆘 Need Help?

If you're stuck:

1. **Run the test:** `node test-setup.js`
2. **Check logs** in terminal and browser console
3. **Try simple mode** if database issues
4. **Clear browser cache** and localStorage
5. **Restart the servers**

**The app is designed to work even without MongoDB/Redis - try simple mode first!** 🎮

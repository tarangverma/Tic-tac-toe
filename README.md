# Multiplayer Tic-Tac-Toe Game

A real-time multiplayer tic-tac-toe game built with React (PWA) frontend and Node.js backend.

## 🎮 Features

- **Real-time Multiplayer**: Play against opponents worldwide with instant updates
- **Smart Matchmaking**: Automatic opponent matching with queue system
- **Server-Authoritative**: All game logic runs on server to prevent cheating
- **PWA Support**: Install as mobile app with offline capabilities
- **Dual Authentication**: Play as guest or create account for stat tracking
- **Global Leaderboard**: Compete for rankings and track your progress
- **Mobile Optimized**: Touch-friendly interface designed for mobile devices

## 🏗️ Architecture

- **Frontend**: React + Vite PWA with TypeScript
- **Backend**: Node.js + Express + Socket.io
- **Game State**: Redis (in-memory sessions)
- **User Data**: MongoDB (persistent data)
- **Authentication**: JWT with guest play support
- **Real-time**: WebSocket communication

## 📁 Project Structure

```
tic-tac-toe/
├── frontend/                 # React PWA application
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── contexts/        # React contexts (Auth, Game)
│   │   ├── pages/           # Page components
│   │   ├── services/        # API and Socket services
│   │   ├── types/           # TypeScript type definitions
│   │   └── utils/           # Utility functions
│   ├── public/              # Static assets
│   └── package.json
├── backend/                  # Node.js server
│   ├── src/
│   │   ├── config/          # Database configurations
│   │   ├── middleware/      # Express middleware
│   │   ├── models/          # MongoDB models
│   │   ├── routes/          # API routes
│   │   ├── services/        # Business logic services
│   │   └── utils/           # Utility functions
│   └── package.json
└── README.md
```

## 🚀 Quick Start

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (local or cloud instance)
- Redis (local or cloud instance)

### Installation

1. **Clone and install dependencies**
```bash
git clone <repository-url>
cd tic-tac-toe
npm run install:all
```

2. **Set up environment variables**

Backend (`backend/.env`):
```env
PORT=3001
NODE_ENV=development
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=7d
MONGODB_URI=mongodb://localhost:27017/tictactoe
REDIS_URL=redis://localhost:6379
FRONTEND_URL=http://localhost:5173
```

Frontend (`frontend/.env`):
```env
VITE_API_URL=http://localhost:3001
```

3. **Start development servers**
```bash
# Start both frontend and backend
npm run dev

# Or start individually
npm run dev:backend  # Backend on port 3001
npm run dev:frontend # Frontend on port 5173
```

4. **Access the application**
- Frontend: http://localhost:5173
- Backend API: http://localhost:3001/api
- Health Check: http://localhost:3001/health

## 🎯 How to Play

1. **Join the Game**
   - Create an account or play as guest
   - Click "Find Match" to join matchmaking queue

2. **Gameplay**
   - Take turns placing X's and O's on the 3x3 grid
   - First to get three in a row (horizontal, vertical, or diagonal) wins
   - Real-time updates show opponent moves instantly

3. **Scoring System**
   - Win: +3 points
   - Draw: +1 point
   - Loss: 0 points

## 🏆 Game Features

### Authentication System
- **Guest Play**: Quick start without registration
- **User Accounts**: Full registration with email verification
- **JWT Tokens**: Secure authentication with refresh logic
- **Session Management**: Automatic reconnection handling

### Matchmaking System
- **Queue Management**: Fair first-come-first-served matching
- **Real-time Updates**: Live queue status and player counts
- **Game Recovery**: Reconnect to active games after disconnection
- **Multiple Simultaneous Games**: Server handles concurrent matches

### Game Logic
- **Server Authority**: All moves validated server-side
- **Win Detection**: Automatic game end detection
- **Forfeit System**: Players can surrender active games
- **Game History**: Complete move tracking and replay capability

### Statistics & Leaderboard
- **Player Stats**: Games played, wins, losses, draws, win rate
- **Global Rankings**: Sort by points, wins, or win rate
- **Real-time Updates**: Live leaderboard updates after each game
- **User Profiles**: Detailed statistics and game history

## 🛠️ Technical Implementation

### Backend Architecture
- **Express.js**: RESTful API server
- **Socket.io**: Real-time WebSocket communication
- **MongoDB**: User accounts and persistent statistics
- **Redis**: Fast game session storage with TTL
- **JWT**: Stateless authentication system

### Frontend Architecture
- **React 18**: Modern React with hooks and context
- **TypeScript**: Type-safe development
- **Vite**: Fast build tool and dev server
- **PWA**: Service worker and app manifest
- **Responsive Design**: Mobile-first CSS approach

### Database Schema

**MongoDB (Users)**
```javascript
{
  username: String,
  email: String,
  password: String (hashed),
  isGuest: Boolean,
  stats: {
    gamesPlayed: Number,
    wins: Number,
    losses: Number,
    draws: Number,
    winRate: Number,
    points: Number
  },
  lastActive: Date,
  isOnline: Boolean
}
```

**Redis (Game Sessions)**
```javascript
{
  id: String,
  players: { X: {id, symbol}, O: {id, symbol} },
  board: Array[9],
  currentTurn: 'X' | 'O',
  status: 'active' | 'finished' | 'abandoned',
  winner: String | null,
  winningLine: Array | null,
  createdAt: Date,
  lastMove: Date
}
```

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - Create new user account
- `POST /api/auth/login` - User login
- `POST /api/auth/guest` - Guest session creation
- `GET /api/auth/profile` - Get user profile
- `POST /api/auth/logout` - User logout
- `GET /api/auth/validate` - Token validation

### Leaderboard
- `GET /api/leaderboard` - Get paginated leaderboard
- `GET /api/leaderboard/user/:username` - Get user stats
- `GET /api/leaderboard/top` - Get top players summary

### WebSocket Events
- `join_queue` - Join matchmaking queue
- `leave_queue` - Leave matchmaking queue
- `make_move` - Make a game move
- `forfeit_game` - Forfeit current game
- `game_found` - Match found notification
- `game_state` - Game state updates
- `queue_status` - Queue status updates

## 🚀 Deployment

### Frontend (Vercel/Netlify)
```bash
cd frontend
npm run build
# Deploy dist/ folder
```

### Backend (Railway/Render/Heroku)
```bash
cd backend
npm start
# Ensure environment variables are set
```

### Environment Setup
- Set up MongoDB Atlas or local MongoDB
- Set up Redis Cloud or local Redis
- Configure CORS for your domain
- Set secure JWT secrets in production

## 🔒 Security Features

- **Input Validation**: All user inputs validated and sanitized
- **Rate Limiting**: API rate limiting to prevent abuse
- **CORS Protection**: Configured for specific origins
- **JWT Security**: Secure token generation and validation
- **Password Hashing**: bcrypt for secure password storage
- **SQL Injection Prevention**: MongoDB ODM protection

## 📱 PWA Features

- **Offline Support**: Service worker for offline functionality
- **App Installation**: Add to home screen capability
- **Push Notifications**: Real-time game notifications (future)
- **Responsive Design**: Works on all device sizes
- **Fast Loading**: Optimized bundle sizes and caching

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test

# E2E tests
npm run test:e2e
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Socket.io for real-time communication
- React team for the amazing framework
- MongoDB and Redis for reliable data storage
- Vite for lightning-fast development experience

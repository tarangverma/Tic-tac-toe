import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import dotenv from "dotenv";
import {
  connectMongoDB,
  connectRedis,
  checkDatabaseHealth,
} from "./config/database.js";
import GameService from "./services/GameService.js";
import authRoutes from "./routes/auth.js";
import leaderboardRoutes from "./routes/leaderboard.js";
import { authenticateSocket } from "./middleware/auth.js";
import User from "./models/User.js";

// Load environment variables
dotenv.config();

const app = express();
const server = createServer(app);

// Socket.io setup with CORS
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true,
  },
});

// Middleware
app.use(helmet());
app.use(morgan("combined"));
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get("/health", async (req, res) => {
  const dbHealth = await checkDatabaseHealth();
  res.json({
    status: "OK",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    databases: dbHealth,
  });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/leaderboard", leaderboardRoutes);

// Basic API info
app.get("/api", (req, res) => {
  res.json({
    message: "Tic-Tac-Toe API Server",
    version: "1.0.0",
    endpoints: {
      auth: "/api/auth",
      leaderboard: "/api/leaderboard",
      health: "/health",
    },
  });
});

// Socket.io authentication middleware
io.use(authenticateSocket);

// Socket.io connection handling
io.on("connection", (socket) => {
  console.log(`User connected: ${socket.id} (${socket.user.username})`);

  // Join user to their personal room for direct messaging
  socket.join(`user:${socket.user.id}`);

  // Handle disconnection
  socket.on("disconnect", async (reason) => {
    console.log(
      `User disconnected: ${socket.id} (${socket.user.username}), reason: ${reason}`
    );

    // Handle player disconnect (removes from queue, forfeits active games for guests)
    const disconnectResult = await GameService.handlePlayerDisconnect(
      socket.user.id,
      socket.user.isGuest
    );

    // If a game was forfeited, notify the opponent
    if (disconnectResult.forfeited && disconnectResult.gameId) {
      console.log(
        `Game ${disconnectResult.gameId} forfeited due to ${socket.user.username} disconnection`
      );

      // Notify all players in the game room
      io.to(`game:${disconnectResult.gameId}`).emit("game_state", {
        game: await GameService.getGame(disconnectResult.gameId),
      });

      io.to(`game:${disconnectResult.gameId}`).emit("opponent_disconnected", {
        disconnectedPlayer: socket.user.username,
        message: "Your opponent disconnected. You win by forfeit!",
      });
    }

    // Update user online status if registered user
    if (!socket.user.isGuest) {
      try {
        await User.findByIdAndUpdate(socket.user.id, {
          isOnline: false,
          lastActive: new Date(),
        });
      } catch (error) {
        console.error("Error updating user status:", error);
      }
    }
  });

  // Basic ping-pong for connection testing
  socket.on("ping", () => {
    socket.emit("pong");
  });

  // Join matchmaking queue
  socket.on("join_queue", async () => {
    try {
      console.log(`${socket.user.username} joining matchmaking queue`);

      // Check if player already has an active game
      const existingGame = await GameService.getPlayerGame(socket.user.id);
      if (existingGame) {
        if (existingGame.status === "active") {
          console.log(
            `${socket.user.username} already has an active game: ${existingGame.id}`
          );
          socket.emit("game_found", { game: existingGame });
          socket.join(`game:${existingGame.id}`);
          return;
        } else if (existingGame.status === "finished") {
          // Clean up finished game before joining queue
          await GameService.cleanupGame(existingGame.id);
        }
      }

      // Try to find a match
      const opponent = await GameService.findMatch(socket.user.id);

      if (opponent) {
        // Create new game
        const game = await GameService.createGame(socket.user, opponent);

        console.log(
          `🎮 Game created: ${game.id} between ${socket.user.username} and ${opponent.username}`
        );

        // Get opponent's socket and join them to the game room
        const opponentSockets = await io
          .in(`user:${opponent.playerId}`)
          .fetchSockets();
        if (opponentSockets.length > 0) {
          opponentSockets[0].join(`game:${game.id}`);
        }

        // Join current socket to game room
        socket.join(`game:${game.id}`);

        // Send game_found event to each player with their specific perspective
        const player1Game = { ...game };
        const player2Game = { ...game };

        // Add player-specific information
        player1Game.yourSymbol = "X";
        player2Game.yourSymbol = "O";

        // Send to each player individually
        io.to(`user:${socket.user.id}`).emit("game_found", {
          game: player1Game,
        });

        io.to(`user:${opponent.playerId}`).emit("game_found", {
          game: player2Game,
        });
      } else {
        // Add to queue
        await GameService.addToQueue(socket.user.id, socket.user);
        socket.emit("queue_joined", { message: "Searching for opponent..." });

        // Send queue status
        const queueStatus = await GameService.getQueueStatus();
        socket.emit("queue_status", queueStatus);
      }
    } catch (error) {
      console.error("Join queue error:", error);
      socket.emit("error", { message: "Failed to join matchmaking queue" });
    }
  });

  // Leave matchmaking queue
  socket.on("leave_queue", async () => {
    try {
      await GameService.removeFromQueue(socket.user.id);
      socket.emit("queue_left", { message: "Left matchmaking queue" });
    } catch (error) {
      console.error("Leave queue error:", error);
    }
  });

  // Join game room (for reconnection)
  socket.on("join_game_room", async (gameId) => {
    try {
      const game = await GameService.getGame(gameId);
      if (
        game &&
        (game.players.X.id === socket.user.id ||
          game.players.O.id === socket.user.id)
      ) {
        socket.join(`game:${gameId}`);
        socket.emit("game_state", { game });
      } else {
        socket.emit("error", { message: "Game not found or access denied" });
      }
    } catch (error) {
      console.error("Join game room error:", error);
      socket.emit("error", { message: "Failed to join game" });
    }
  });

  // Make a move
  socket.on("make_move", async (data) => {
    try {
      const { gameId, position } = data;

      if (typeof position !== "number" || position < 0 || position > 8) {
        socket.emit("error", { message: "Invalid move position" });
        return;
      }

      const updatedGame = await GameService.makeMove(
        gameId,
        socket.user.id,
        position
      );

      // Broadcast game state to all players in the game
      io.to(`game:${gameId}`).emit("game_state", { game: updatedGame });

      // If game is finished, update user statistics
      if (updatedGame.status === "finished") {
        await updatePlayerStats(updatedGame);

        // Clean up game after a delay
        setTimeout(async () => {
          await GameService.cleanupGame(gameId);
        }, 30000); // 30 seconds delay
      }
    } catch (error) {
      console.error("Make move error:", error);
      socket.emit("error", { message: error.message || "Invalid move" });
    }
  });

  // Get current game state
  socket.on("get_game_state", async (gameId) => {
    try {
      const game = await GameService.getGame(gameId);
      if (
        game &&
        (game.players.X.id === socket.user.id ||
          game.players.O.id === socket.user.id)
      ) {
        socket.emit("game_state", { game });
      } else {
        socket.emit("error", { message: "Game not found or access denied" });
      }
    } catch (error) {
      console.error("Get game state error:", error);
      socket.emit("error", { message: "Failed to get game state" });
    }
  });

  // Forfeit game
  socket.on("forfeit_game", async (gameId) => {
    try {
      const game = await GameService.getGame(gameId);
      if (!game || game.status !== "active") {
        socket.emit("error", { message: "Game not found or already finished" });
        return;
      }

      if (
        game.players.X.id !== socket.user.id &&
        game.players.O.id !== socket.user.id
      ) {
        socket.emit("error", { message: "You are not in this game" });
        return;
      }

      // Determine winner (opponent of the player who forfeited)
      const forfeitingPlayer = game.players.X.id === socket.user.id ? "X" : "O";
      const winner = forfeitingPlayer === "X" ? "O" : "X";

      game.status = "finished";
      game.winner = winner;
      game.forfeit = true;
      game.forfeitedBy = forfeitingPlayer;

      await GameService.updateGame(gameId, game);

      // Notify all players
      io.to(`game:${gameId}`).emit("game_state", { game });
      io.to(`game:${gameId}`).emit("game_forfeited", {
        forfeitedBy: socket.user.username,
        winner: winner,
      });

      // Update statistics
      await updatePlayerStats(game);

      // Clean up game
      setTimeout(async () => {
        await GameService.cleanupGame(gameId);
      }, 10000); // 10 seconds delay
    } catch (error) {
      console.error("Forfeit game error:", error);
      socket.emit("error", { message: "Failed to forfeit game" });
    }
  });
});

// Helper function to update player statistics
async function updatePlayerStats(game) {
  try {
    if (game.status !== "finished") return;

    const playerX = game.players.X;
    const playerO = game.players.O;

    // Don't update stats for guest players
    if (playerX.id.startsWith("guest_") || playerO.id.startsWith("guest_")) {
      return;
    }

    let xResult, oResult;

    if (game.winner === "draw") {
      xResult = oResult = "draw";
    } else if (game.winner === "X") {
      xResult = "win";
      oResult = "loss";
    } else {
      xResult = "loss";
      oResult = "win";
    }

    // Update both players' stats
    const [userX, userO] = await Promise.all([
      User.findById(playerX.id),
      User.findById(playerO.id),
    ]);

    if (userX) {
      await userX.updateStats(xResult);
    }
    if (userO) {
      await userO.updateStats(oResult);
    }
  } catch (error) {
    console.error("Error updating player stats:", error);
  }
}

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: "Something went wrong!",
    message:
      process.env.NODE_ENV === "development"
        ? err.message
        : "Internal server error",
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

const PORT = process.env.PORT || 3001;

// Initialize databases and start server
async function startServer() {
  try {
    // Connect to databases
    await connectMongoDB();
    await connectRedis();

    // Initialize game service
    await GameService.initialize();

    server.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📊 Health check: http://localhost:${PORT}/health`);
      console.log(`🎮 API endpoint: http://localhost:${PORT}/api`);
      console.log(`🔌 Socket.io ready for connections`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

startServer();

export { app, io, server };

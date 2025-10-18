import { getRedisClient } from "../config/database.js";

class GameService {
  constructor() {
    this.redis = null;
    this.gamePrefix = "game:";
    this.queuePrefix = "queue:";
    this.playerPrefix = "player:";
    this.gameExpiry = 3600; // 1 hour in seconds
  }

  async initialize() {
    this.redis = getRedisClient();
    if (!this.redis) {
      console.warn("Redis not available, using in-memory storage");
      this.games = new Map();
      this.queue = [];
      this.playerGames = new Map();
    }
  }

  // Create a new game
  async createGame(player1Data, player2Data) {
    const gameId = `game_${Date.now()}_${Math.random()
      .toString(36)
      .substr(2, 9)}`;

    const gameData = {
      id: gameId,
      players: {
        X: {
          id: player1Data.id || player1Data.playerId,
          username: player1Data.username,
          symbol: "X",
        },
        O: {
          id: player2Data.id || player2Data.playerId,
          username: player2Data.username,
          symbol: "O",
        },
      },
      board: Array(9).fill(null),
      currentTurn: "X",
      status: "active", // active, finished, abandoned
      winner: null,
      winningLine: null,
      createdAt: new Date().toISOString(),
      lastMove: new Date().toISOString(),
    };

    const player1Id = player1Data.id || player1Data.playerId;
    const player2Id = player2Data.id || player2Data.playerId;

    if (this.redis) {
      await this.redis.setEx(
        `${this.gamePrefix}${gameId}`,
        this.gameExpiry,
        JSON.stringify(gameData)
      );

      // Track player games
      await this.redis.setEx(
        `${this.playerPrefix}${player1Id}`,
        this.gameExpiry,
        gameId
      );
      await this.redis.setEx(
        `${this.playerPrefix}${player2Id}`,
        this.gameExpiry,
        gameId
      );
    } else {
      this.games.set(gameId, gameData);
      this.playerGames.set(player1Id, gameId);
      this.playerGames.set(player2Id, gameId);
    }

    return gameData;
  }

  // Get game by ID
  async getGame(gameId) {
    if (this.redis) {
      const gameData = await this.redis.get(`${this.gamePrefix}${gameId}`);
      return gameData ? JSON.parse(gameData) : null;
    } else {
      return this.games.get(gameId) || null;
    }
  }

  // Update game state
  async updateGame(gameId, gameData) {
    gameData.lastMove = new Date().toISOString();

    if (this.redis) {
      await this.redis.setEx(
        `${this.gamePrefix}${gameId}`,
        this.gameExpiry,
        JSON.stringify(gameData)
      );
    } else {
      this.games.set(gameId, gameData);
    }

    return gameData;
  }

  // Make a move
  async makeMove(gameId, playerId, position) {
    const game = await this.getGame(gameId);
    if (!game) {
      throw new Error("Game not found");
    }

    // Validate move
    if (game.status !== "active") {
      throw new Error("Game is not active");
    }

    if (position < 0 || position > 8) {
      throw new Error("Invalid position");
    }

    if (game.board[position] !== null) {
      throw new Error("Position already occupied");
    }

    // Check if it's player's turn
    const playerSymbol =
      game.players.X.id === playerId
        ? "X"
        : game.players.O.id === playerId
        ? "O"
        : null;

    if (!playerSymbol) {
      throw new Error("Player not in this game");
    }

    if (game.currentTurn !== playerSymbol) {
      throw new Error("Not your turn");
    }

    // Make the move
    game.board[position] = playerSymbol;
    game.currentTurn = playerSymbol === "X" ? "O" : "X";

    // Check for winner
    const result = this.checkGameResult(game.board);
    if (result.winner) {
      game.status = "finished";
      game.winner = result.winner;
      game.winningLine = result.winningLine;
    } else if (result.isDraw) {
      game.status = "finished";
      game.winner = "draw";
    }

    await this.updateGame(gameId, game);
    return game;
  }

  // Check game result (winner or draw)
  checkGameResult(board) {
    const winningLines = [
      [0, 1, 2],
      [3, 4, 5],
      [6, 7, 8], // rows
      [0, 3, 6],
      [1, 4, 7],
      [2, 5, 8], // columns
      [0, 4, 8],
      [2, 4, 6], // diagonals
    ];

    // Check for winner
    for (const line of winningLines) {
      const [a, b, c] = line;
      if (board[a] && board[a] === board[b] && board[a] === board[c]) {
        return {
          winner: board[a],
          winningLine: line,
          isDraw: false,
        };
      }
    }

    // Check for draw
    const isDraw = board.every((cell) => cell !== null);

    return {
      winner: null,
      winningLine: null,
      isDraw,
    };
  }

  // Get player's current game
  async getPlayerGame(playerId) {
    if (this.redis) {
      const gameId = await this.redis.get(`${this.playerPrefix}${playerId}`);
      return gameId ? await this.getGame(gameId) : null;
    } else {
      const gameId = this.playerGames.get(playerId);
      return gameId ? this.games.get(gameId) : null;
    }
  }

  // Add player to matchmaking queue
  async addToQueue(playerId, playerData) {
    if (this.redis) {
      const queueData = {
        playerId,
        ...playerData,
        joinedAt: new Date().toISOString(),
      };
      await this.redis.lPush(
        `${this.queuePrefix}waiting`,
        JSON.stringify(queueData)
      );
    } else {
      this.queue.push({
        playerId,
        ...playerData,
        joinedAt: new Date().toISOString(),
      });
    }
  }

  // Find match from queue
  async findMatch(playerId) {
    if (this.redis) {
      const waitingPlayer = await this.redis.rPop(`${this.queuePrefix}waiting`);
      if (waitingPlayer) {
        const playerData = JSON.parse(waitingPlayer);
        if (playerData.playerId !== playerId) {
          return playerData;
        } else {
          // Put back if it's the same player
          await this.redis.lPush(`${this.queuePrefix}waiting`, waitingPlayer);
        }
      }
    } else {
      const waitingPlayerIndex = this.queue.findIndex(
        (p) => p.playerId !== playerId
      );
      if (waitingPlayerIndex !== -1) {
        return this.queue.splice(waitingPlayerIndex, 1)[0];
      }
    }
    return null;
  }

  // Remove player from queue
  async removeFromQueue(playerId) {
    if (this.redis) {
      // Get all queue items
      const queueLength = await this.redis.lLen(`${this.queuePrefix}waiting`);
      const items = await this.redis.lRange(
        `${this.queuePrefix}waiting`,
        0,
        queueLength - 1
      );

      // Remove the specific player
      for (const item of items) {
        const playerData = JSON.parse(item);
        if (playerData.playerId === playerId || playerData.id === playerId) {
          await this.redis.lRem(`${this.queuePrefix}waiting`, 1, item);
          break;
        }
      }
    } else {
      const index = this.queue.findIndex(
        (p) => p.playerId === playerId || p.id === playerId
      );
      if (index !== -1) {
        this.queue.splice(index, 1);
      }
    }
  }

  // Clean up finished games
  async cleanupGame(gameId) {
    const game = await this.getGame(gameId);
    if (game && game.status === "finished") {
      if (this.redis) {
        await this.redis.del(`${this.gamePrefix}${gameId}`);
        await this.redis.del(`${this.playerPrefix}${game.players.X.id}`);
        await this.redis.del(`${this.playerPrefix}${game.players.O.id}`);
      } else {
        this.games.delete(gameId);
        this.playerGames.delete(game.players.X.id);
        this.playerGames.delete(game.players.O.id);
      }
    }
  }

  // Clean up player's game mapping (useful for disconnections)
  async cleanupPlayerGame(playerId) {
    if (this.redis) {
      await this.redis.del(`${this.playerPrefix}${playerId}`);
    } else {
      this.playerGames.delete(playerId);
    }
  }

  // Handle player disconnection - forfeit active game if exists
  async handlePlayerDisconnect(playerId, isGuest = false) {
    try {
      // Remove from queue
      await this.removeFromQueue(playerId);

      // Check for active game
      const game = await this.getPlayerGame(playerId);

      if (game) {
        if (game.status === "active") {
          // For guest users, immediately forfeit the game
          // For registered users, we could add a grace period (future enhancement)
          if (isGuest) {
            const forfeitingPlayer = game.players.X.id === playerId ? "X" : "O";
            const winner = forfeitingPlayer === "X" ? "O" : "X";

            game.status = "finished";
            game.winner = winner;
            game.forfeit = true;
            game.forfeitedBy = forfeitingPlayer;
            game.disconnected = true;

            await this.updateGame(game.id, game);

            return {
              gameId: game.id,
              forfeited: true,
              opponent: game.players[winner],
            };
          }
        } else if (game.status === "finished") {
          // Clean up finished game
          await this.cleanupGame(game.id);
        }
      }

      // Clean up player game mapping
      await this.cleanupPlayerGame(playerId);

      return { forfeited: false };
    } catch (error) {
      console.error("Error handling player disconnect:", error);
      return { forfeited: false };
    }
  }

  // Get queue status
  async getQueueStatus() {
    if (this.redis) {
      const queueLength = await this.redis.lLen(`${this.queuePrefix}waiting`);
      return { playersWaiting: queueLength };
    } else {
      return { playersWaiting: this.queue.length };
    }
  }
}

export default new GameService();

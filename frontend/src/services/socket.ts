// import { io, Socket } from "socket.io-client";
// import {
//   type Game,
//   type GameFoundEvent,
//   type GameStateEvent,
//   type ErrorEvent,
//   type QueueStatus,
//   type MoveData,
// } from "../types";

// class SocketService {
//   private socket: Socket | null = null;
//   private token: string | null = null;

//   connect(token: string): Promise<void> {
//     return new Promise((resolve, reject) => {
//       this.token = token;
//       const serverUrl = import.meta.env.VITE_API_URL || "http://localhost:3001";

//       this.socket = io(serverUrl, {
//         auth: {
//           token: token,
//         },
//         transports: ["websocket", "polling"],
//       });

//       this.socket.on("connect", () => {
//         console.log("Connected to server");
//         resolve();
//       });

//       this.socket.on("connect_error", (error) => {
//         console.error("Connection error:", error);
//         reject(error);
//       });

//       this.socket.on("disconnect", (reason) => {
//         console.log("Disconnected from server:", reason);
//       });
//     });
//   }

//   disconnect(): void {
//     if (this.socket) {
//       this.socket.disconnect();
//       this.socket = null;
//     }
//   }

//   isConnected(): boolean {
//     return this.socket?.connected || false;
//   }

//   // Game events
//   joinQueue(): void {
//     this.socket?.emit("join_queue");
//   }

//   leaveQueue(): void {
//     this.socket?.emit("leave_queue");
//   }

//   joinGameRoom(gameId: string): void {
//     this.socket?.emit("join_game_room", gameId);
//   }

//   makeMove(data: MoveData): void {
//     this.socket?.emit("make_move", data);
//   }

//   getGameState(gameId: string): void {
//     this.socket?.emit("get_game_state", gameId);
//   }

//   forfeitGame(gameId: string): void {
//     this.socket?.emit("forfeit_game", gameId);
//   }

//   // Event listeners
//   onGameFound(callback: (data: GameFoundEvent) => void): void {
//     this.socket?.on("game_found", callback);
//   }

//   onGameState(callback: (data: GameStateEvent) => void): void {
//     this.socket?.on("game_state", callback);
//   }

//   onQueueJoined(callback: (data: { message: string }) => void): void {
//     this.socket?.on("queue_joined", callback);
//   }

//   onQueueLeft(callback: (data: { message: string }) => void): void {
//     this.socket?.on("queue_left", callback);
//   }

//   onQueueStatus(callback: (data: QueueStatus) => void): void {
//     this.socket?.on("queue_status", callback);
//   }

//   onJoinGameRoom(callback: (gameId: string) => void): void {
//     this.socket?.on("join_game_room", callback);
//   }

//   onGameForfeited(
//     callback: (data: { forfeitedBy: string; winner: string }) => void
//   ): void {
//     this.socket?.on("game_forfeited", callback);
//   }

//   onError(callback: (data: ErrorEvent) => void): void {
//     this.socket?.on("error", callback);
//   }

//   onPong(callback: () => void): void {
//     this.socket?.on("pong", callback);
//   }

//   // Remove event listeners
//   offGameFound(): void {
//     this.socket?.off("game_found");
//   }

//   offGameState(): void {
//     this.socket?.off("game_state");
//   }

//   offQueueJoined(): void {
//     this.socket?.off("queue_joined");
//   }

//   offQueueLeft(): void {
//     this.socket?.off("queue_left");
//   }

//   offQueueStatus(): void {
//     this.socket?.off("queue_status");
//   }

//   offJoinGameRoom(): void {
//     this.socket?.off("join_game_room");
//   }

//   offGameForfeited(): void {
//     this.socket?.off("game_forfeited");
//   }

//   offError(): void {
//     this.socket?.off("error");
//   }

//   offPong(): void {
//     this.socket?.off("pong");
//   }

//   // Utility methods
//   ping(): void {
//     this.socket?.emit("ping");
//   }

//   // Remove all listeners
//   removeAllListeners(): void {
//     this.socket?.removeAllListeners();
//   }
// }

// export default new SocketService();
import { io, Socket } from "socket.io-client";
import {
  type Game,
  type GameFoundEvent,
  type GameStateEvent,
  type ErrorEvent,
  type QueueStatus,
  type MoveData,
} from "../types";

class SocketService {
  private socket: Socket | null = null;
  private token: string | null = null;
  private isConnecting: boolean = false;

  connect(token: string): Promise<void> {
    return new Promise((resolve, reject) => {
      // If already connected or connecting, resolve immediately
      if (this.socket?.connected) {
        resolve();
        return;
      }

      if (this.isConnecting) {
        // Wait for current connection attempt
        this.socket?.once("connect", resolve);
        this.socket?.once("connect_error", reject);
        return;
      }

      this.isConnecting = true;
      this.token = token;
      const serverUrl = import.meta.env.VITE_API_URL || "http://localhost:3001";

      console.log("🔌 Connecting to socket server...", serverUrl);

      this.socket = io(serverUrl, {
        auth: {
          token: token,
        },
        transports: ["websocket", "polling"],
      });

      this.socket.on("connect", () => {
        console.log("✅ Connected to server, Socket ID:", this.socket?.id);
        this.isConnecting = false;
        resolve();
      });

      this.socket.on("connect_error", (error) => {
        console.error("❌ Connection error:", error);
        this.isConnecting = false;
        reject(error);
      });

      this.socket.on("disconnect", (reason) => {
        console.log("🔴 Disconnected from server:", reason);
        this.isConnecting = false;
      });

      // Add global event logger for debugging
      this.socket.onAny((eventName, ...args) => {
        console.log(`📢 Socket event [${eventName}]:`, args);
      });
    });
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    this.isConnecting = false;
  }

  isConnected(): boolean {
    return this.socket?.connected || false;
  }

  // Add this method to get socket instance for debugging
  getSocket(): Socket | null {
    return this.socket;
  }

  // Game events
  joinQueue(): void {
    console.log("🎮 Emitting join_queue");
    this.socket?.emit("join_queue");
  }

  leaveQueue(): void {
    console.log("🎮 Emitting leave_queue");
    this.socket?.emit("leave_queue");
  }

  joinGameRoom(gameId: string): void {
    console.log("🎮 Emitting join_game_room:", gameId);
    this.socket?.emit("join_game_room", gameId);
  }

  makeMove(data: MoveData): void {
    console.log("🎮 Emitting make_move:", data);
    this.socket?.emit("make_move", data);
  }

  getGameState(gameId: string): void {
    console.log("🎮 Emitting get_game_state:", gameId);
    this.socket?.emit("get_game_state", gameId);
  }

  forfeitGame(gameId: string): void {
    console.log("🎮 Emitting forfeit_game:", gameId);
    this.socket?.emit("forfeit_game", gameId);
  }

  // Event listeners - rest remains the same...
  onGameFound(callback: (data: GameFoundEvent) => void): void {
    this.socket?.on("game_found", callback);
  }

  onGameState(callback: (data: GameStateEvent) => void): void {
    this.socket?.on("game_state", callback);
  }

  onQueueJoined(callback: (data: { message: string }) => void): void {
    this.socket?.on("queue_joined", callback);
  }

  onQueueLeft(callback: (data: { message: string }) => void): void {
    this.socket?.on("queue_left", callback);
  }

  onQueueStatus(callback: (data: QueueStatus) => void): void {
    this.socket?.on("queue_status", callback);
  }

  onJoinGameRoom(callback: (gameId: string) => void): void {
    this.socket?.on("join_game_room", callback);
  }

  onGameForfeited(
    callback: (data: { forfeitedBy: string; winner: string }) => void
  ): void {
    this.socket?.on("game_forfeited", callback);
  }

  onOpponentDisconnected(
    callback: (data: { disconnectedPlayer: string; message: string }) => void
  ): void {
    this.socket?.on("opponent_disconnected", callback);
  }

  onError(callback: (data: ErrorEvent) => void): void {
    this.socket?.on("error", callback);
  }

  onPong(callback: () => void): void {
    this.socket?.on("pong", callback);
  }

  // Remove event listeners - rest remains the same...
  offGameFound(): void {
    this.socket?.off("game_found");
  }

  offGameState(): void {
    this.socket?.off("game_state");
  }

  offQueueJoined(): void {
    this.socket?.off("queue_joined");
  }

  offQueueLeft(): void {
    this.socket?.off("queue_left");
  }

  offQueueStatus(): void {
    this.socket?.off("queue_status");
  }

  offJoinGameRoom(): void {
    this.socket?.off("join_game_room");
  }

  offGameForfeited(): void {
    this.socket?.off("game_forfeited");
  }

  offOpponentDisconnected(): void {
    this.socket?.off("opponent_disconnected");
  }

  offError(): void {
    this.socket?.off("error");
  }

  offPong(): void {
    this.socket?.off("pong");
  }

  // Utility methods
  ping(): void {
    this.socket?.emit("ping");
  }

  // Remove all listeners
  removeAllListeners(): void {
    this.socket?.removeAllListeners();
  }
}

export default new SocketService();

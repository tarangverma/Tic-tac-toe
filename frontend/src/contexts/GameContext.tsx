import React, { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { type Game, type GameFoundEvent, type GameStateEvent, type QueueStatus } from "../types";
import socketService from "../services/socket";
import { useAuth } from "./AuthContext";

interface GameContextType {
  currentGame: Game | null;
  isInQueue: boolean;
  queueStatus: QueueStatus | null;
  gameError: string | null;
  joinQueue: () => void;
  leaveQueue: () => void;
  makeMove: (position: number) => void;
  forfeitGame: () => void;
  clearGameError: () => void;
  isPlayerTurn: boolean;
  playerSymbol: "X" | "O" | null;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export const useGame = () => {
  const context = useContext(GameContext);
  if (!context) throw new Error("useGame must be used within a GameProvider");
  return context;
};

interface GameProviderProps {
  children: ReactNode;
}

export const GameProvider: React.FC<GameProviderProps> = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [currentGame, setCurrentGame] = useState<Game | null>(null);
  const [isInQueue, setIsInQueue] = useState(false);
  const [queueStatus, setQueueStatus] = useState<QueueStatus | null>(null);
  const [gameError, setGameError] = useState<string | null>(null);

const playerSymbol = React.useMemo<"X" | "O" | null>(() => {
  if (!currentGame || !user) return null;
  
  console.log("🔍 Player Symbol Calculation:", {
    user: user.id,
    playerX: currentGame.players.X.id,
    playerO: currentGame.players.O.id,
    isX: currentGame.players.X.id === user.id,
    isO: currentGame.players.O.id === user.id
  });
  
  if (currentGame.players.X.id === user.id) return "X";
  if (currentGame.players.O.id === user.id) return "O";
  return null;
}, [currentGame, user]);

const isPlayerTurn = React.useMemo(() => {
  if (!currentGame || !playerSymbol) return false;
  
  console.log("🔍 Turn Debug:", {
    currentTurn: currentGame.currentTurn,
    playerSymbol,
    status: currentGame.status,
    isPlayerTurn: currentGame.currentTurn === playerSymbol && currentGame.status === "active"
  });
  
  return (
    currentGame.currentTurn === playerSymbol &&
    currentGame.status === "active"
  );
}, [currentGame, playerSymbol]);


  // ✅ Socket listeners
  useEffect(() => {
    if (!isAuthenticated) return;

    console.log("🔌 Setting up socket listeners...");

    const handleGameFound = (data: GameFoundEvent) => {
      console.log("🎯 Game found event received:", data);
      setCurrentGame(data.game);
      setIsInQueue(false);
      setGameError(null);
    };

    const handleGameState = (data: GameStateEvent) => {
      console.log("🔄 Game state update:", data);
      setCurrentGame(data.game);
    };

    const handleQueueJoined = (data: { message: string }) => {
      console.log("👥 Queue joined:", data);
      setIsInQueue(true);
    };

    const handleQueueLeft = () => {
      console.log("🚪 Queue left");
      setIsInQueue(false);
    };

    const handleQueueStatus = (data: QueueStatus) => {
      console.log("📊 Queue status:", data);
      setQueueStatus(data);
    };

    const handleJoinGameRoom = (gameId: string) => {
      console.log("🏠 Join game room:", gameId);
      socketService.joinGameRoom(gameId);
    };

    const handleError = (data: { message: string }) => {
      console.error("❌ Game error:", data);
      setGameError(data.message);
    };

    const handleOpponentDisconnected = (data: { disconnectedPlayer: string; message: string }) => {
      console.log("🔴 Opponent disconnected:", data);
      setGameError(`${data.message}`);
      // The game state update will come through handleGameState
    };

    // Register listeners
    socketService.onGameFound(handleGameFound);
    socketService.onGameState(handleGameState);
    socketService.onQueueJoined(handleQueueJoined);
    socketService.onQueueLeft(handleQueueLeft);
    socketService.onQueueStatus(handleQueueStatus);
    socketService.onJoinGameRoom(handleJoinGameRoom);
    socketService.onOpponentDisconnected(handleOpponentDisconnected);
    socketService.onError(handleError);

    return () => {
      console.log("🧹 Cleaning up socket listeners");
      socketService.offGameFound();
      socketService.offGameState();
      socketService.offQueueJoined();
      socketService.offQueueLeft();
      socketService.offQueueStatus();
      socketService.offJoinGameRoom();
      socketService.offOpponentDisconnected();
      socketService.offError();
    };
  }, [isAuthenticated]);

  // 🎮 Actions
  const joinQueue = () => {
    if (!isAuthenticated) {
      setGameError("You must be logged in to play");
      return;
    }
    if (currentGame?.status === "active") {
      setGameError("You are already in a game");
      return;
    }
    socketService.joinQueue();
  };

  const leaveQueue = () => {
    socketService.leaveQueue();
    setIsInQueue(false);
  };

  const makeMove = (position: number) => {
    if (!currentGame) return setGameError("No active game");
    if (!isPlayerTurn) return setGameError("Not your turn");
    if (currentGame.board[position] !== null)
      return setGameError("Position already occupied");
    socketService.makeMove({ gameId: currentGame.id, position });
  };

  const forfeitGame = () => {
    if (!currentGame) return setGameError("No active game");
    if (currentGame.status !== "active")
      return setGameError("Game is not active");
    socketService.forfeitGame(currentGame.id);
  };

  const clearGameError = () => setGameError(null);

  // Reset on logout
  useEffect(() => {
    if (!isAuthenticated) {
      setCurrentGame(null);
      setIsInQueue(false);
      setQueueStatus(null);
      setGameError(null);
    }
  }, [isAuthenticated]);

  return (
    <GameContext.Provider
      value={{
        currentGame,
        isInQueue,
        queueStatus,
        gameError,
        joinQueue,
        leaveQueue,
        makeMove,
        forfeitGame,
        clearGameError,
        isPlayerTurn,
        playerSymbol,
      }}
    >
      {children}
    </GameContext.Provider>
  );
};

export interface User {
  id: string;
  username: string;
  email?: string;
  isGuest: boolean;
  type: "user" | "guest";
  stats?: UserStats;
  isOnline?: boolean;
  lastActive?: string;
  createdAt?: string;
}

export interface UserStats {
  gamesPlayed: number;
  wins: number;
  losses: number;
  draws: number;
  winRate: number;
  points: number;
}

export interface GamePlayer {
  id: string;
  username: string;
  symbol: "X" | "O";
}

export interface Game {
  id: string;
  players: {
    X: GamePlayer;
    O: GamePlayer;
  };
  board: (string | null)[];
  currentTurn: "X" | "O";
  status: "active" | "finished" | "abandoned";
  winner: string | null;
  winningLine: number[] | null;
  createdAt: string;
  lastMove: string;
  forfeit?: boolean;
  forfeitedBy?: "X" | "O";
}

export interface LeaderboardEntry {
  rank: number;
  username: string;
  stats: UserStats;
  memberSince: string;
}

export interface LeaderboardResponse {
  leaderboard: LeaderboardEntry[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalUsers: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
  sortBy: string;
  userRank?: number;
}

export interface AuthResponse {
  message: string;
  token: string;
  user: User;
}

export interface ApiError {
  error: string;
  message?: string;
}

export interface QueueStatus {
  playersWaiting: number;
}

export interface GameFoundEvent {
  game: Game;
  opponent: User;
}

export interface GameStateEvent {
  game: Game;
}

export interface ErrorEvent {
  message: string;
}

export type GameResult = "win" | "loss" | "draw";

export interface MoveData {
  gameId: string;
  position: number;
}

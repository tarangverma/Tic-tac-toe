import React from "react";
import { useGame } from "../contexts/GameContext";
import { useAuth } from "../contexts/AuthContext";

const GameBoard: React.FC = () => {
  const { currentGame, makeMove, isPlayerTurn, playerSymbol, forfeitGame } =
    useGame();
  const { user } = useAuth();

  if (!currentGame) {
    return (
      <div className="card text-center">
        <div className="card-header">
          <h2 className="card-title">No Active Game</h2>
          <p className="card-subtitle">Join the queue to find a match!</p>
        </div>
      </div>
    );
  }

  const handleCellClick = (position: number) => {
    if (!isPlayerTurn || currentGame.board[position] !== null) {
      return;
    }
    makeMove(position);
  };

  const getCellClass = (position: number) => {
    const value = currentGame.board[position];
    let className = "game-cell";

    if (value) {
      className += ` ${value.toLowerCase()}`;
    }

    // Highlight winning line
    if (currentGame.winningLine?.includes(position)) {
      className += " winning";
    }

    return className;
  };

  const getGameStatus = () => {
    if (currentGame.status === "finished") {
      if (currentGame.winner === "draw") {
        return "It's a draw!";
      } else if (currentGame.winner === playerSymbol) {
        return "You won! 🎉";
      } else {
        return "You lost 😔";
      }
    } else if (isPlayerTurn) {
      return "Your turn";
    } else {
      return "Opponent's turn";
    }
  };

  const getStatusClass = () => {
    if (currentGame.status === "finished") {
      if (currentGame.winner === "draw") {
        return "alert-warning";
      } else if (currentGame.winner === playerSymbol) {
        return "alert-success";
      } else {
        return "alert-error";
      }
    } else if (isPlayerTurn) {
      return "alert-info";
    } else {
      return "alert-warning";
    }
  };

  const opponent =
    currentGame.players.X.id === user?.id
      ? currentGame.players.O
      : currentGame.players.X;

  return (
    <div className="card">
      <div className="card-header text-center">
        <h2 className="card-title">Tic-Tac-Toe</h2>
        <div className="flex justify-between items-center mt-2">
          <div className="text-center">
            <div className="font-weight-bold">You</div>
            <div className="text-secondary">
              {user?.username} ({playerSymbol})
            </div>
          </div>
          <div className="text-center">
            <div className="font-weight-bold">VS</div>
          </div>
          <div className="text-center">
            <div className="font-weight-bold">Opponent</div>
            <div className="text-secondary">
              {opponent.username || opponent.id || "Waiting..."} ({playerSymbol === "X" ? "O" : "X"})
            </div>
          </div>
        </div>
      </div>

      <div className={`alert ${getStatusClass()}`}>{getGameStatus()}</div>

      <div className="game-board">
        {currentGame.board.map((cell, index) => (
          <button
            key={index}
            className={getCellClass(index)}
            onClick={() => handleCellClick(index)}
            disabled={
              !isPlayerTurn || cell !== null || currentGame.status !== "active"
            }
          >
            {cell}
          </button>
        ))}
      </div>

      {currentGame.status === "active" && (
        <div className="text-center mt-3">
          <button
            className="btn btn-danger btn-small"
            onClick={() => {
              if (
                window.confirm("Are you sure you want to forfeit this game?")
              ) {
                forfeitGame();
              }
            }}
          >
            Forfeit Game
          </button>
        </div>
      )}

      {currentGame.forfeit && (
        <div className="alert alert-warning mt-2">Game ended by forfeit</div>
      )}
    </div>
  );
};

export default GameBoard;

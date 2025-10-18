import React, { useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useGame } from '../contexts/GameContext';
import GameBoard from '../components/GameBoard';
import Matchmaking from '../components/Matchmaking';
import { Navigate } from 'react-router';

const GamePage: React.FC = () => {
  const { isAuthenticated, user } = useAuth();
  const { currentGame, gameError, clearGameError } = useGame();

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Clear game error when component mounts
  useEffect(() => {
    if (gameError) {
      const timer = setTimeout(() => {
        clearGameError();
      }, 5000); // Clear error after 5 seconds

      return () => clearTimeout(timer);
    }
  }, [gameError, clearGameError]);

  return (
    <div className="container">
      <div className="text-center mb-3">
        <h1>🎮 Game Room</h1>
        <p className="text-secondary">
          Welcome, <strong>{user?.username}</strong>
          {user?.isGuest && <span> (Guest Player)</span>}
        </p>
      </div>

      {/* Display game errors */}
      {gameError && (
        <div className="alert alert-error mb-3">
          <span>{gameError}</span>
          <button 
            className="btn btn-small btn-secondary ml-2"
            onClick={clearGameError}
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="grid" style={{ 
        gridTemplateColumns: currentGame?.status === 'active' ? '1fr' : '1fr', 
        gap: '2rem',
        maxWidth: '800px',
        margin: '0 auto'
      }}>
        {/* Main game area */}
        <div>
          {currentGame?.status === 'active' ? (
            <GameBoard />
          ) : (
            <Matchmaking />
          )}
        </div>

        {/* Sidebar with game info */}
        {currentGame?.status === 'active' && (
          <div>
            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Game Info</h3>
              </div>
              
              <div className="mb-3">
                <div className="text-secondary mb-1">Game ID</div>
                <div style={{ fontFamily: 'monospace', fontSize: '0.9rem' }}>
                  {currentGame.id}
                </div>
              </div>

              <div className="mb-3">
                <div className="text-secondary mb-1">Started</div>
                <div>
                  {new Date(currentGame.createdAt).toLocaleString()}
                </div>
              </div>

              <div className="mb-3">
                <div className="text-secondary mb-1">Status</div>
                <div>
                  {currentGame.status === 'active' ? (
                    <span style={{ color: 'var(--success-color)' }}>🟢 Active</span>
                  ) : currentGame.status === 'finished' ? (
                    <span style={{ color: 'var(--warning-color)' }}>🏁 Finished</span>
                  ) : (
                    <span style={{ color: 'var(--error-color)' }}>❌ Abandoned</span>
                  )}
                </div>
              </div>

              {(currentGame as any)?.status === 'finished' && (
                <div className="mb-3">
                  <div className="text-secondary mb-1">Result</div>
                  <div>
                    {currentGame.winner === 'draw' ? (
                      <span style={{ color: 'var(--warning-color)' }}>🤝 Draw</span>
                    ) : (
                      <span style={{ color: 'var(--success-color)' }}>
                        🏆 {currentGame.winner} Wins!
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* User stats (for registered users) */}
            {!user?.isGuest && user?.stats && (
              <div className="card">
                <div className="card-header">
                  <h3 className="card-title">Your Stats</h3>
                </div>
                
                <div className="grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
                  <div className="text-center">
                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>
                      {user.stats.gamesPlayed}
                    </div>
                    <div className="text-secondary">Games</div>
                  </div>
                  <div className="text-center">
                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--success-color)' }}>
                      {user.stats.wins}
                    </div>
                    <div className="text-secondary">Wins</div>
                  </div>
                  <div className="text-center">
                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>
                      {user.stats.winRate}%
                    </div>
                    <div className="text-secondary">Win Rate</div>
                  </div>
                  <div className="text-center">
                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>
                      {user.stats.points}
                    </div>
                    <div className="text-secondary">Points</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Game finished actions */}
      {currentGame?.status === 'finished' && (
        <div className="text-center mt-4">
          <div className="card" style={{ maxWidth: '400px', margin: '0 auto' }}>
            <h3>Game Over!</h3>
            <p className="mb-3">
              {currentGame.winner === 'draw' 
                ? "It's a draw! Good game!" 
                : `${currentGame.winner} wins! ${currentGame.winner === (currentGame.players.X.id === user?.id ? 'X' : 'O') ? 'Congratulations!' : 'Better luck next time!'}`
              }
            </p>
            <button 
              className="btn btn-primary"
              onClick={() => window.location.reload()}
            >
              Play Again
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default GamePage;

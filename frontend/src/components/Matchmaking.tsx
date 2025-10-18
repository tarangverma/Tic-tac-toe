import React from 'react';
import { useGame } from '../contexts/GameContext';
import { useAuth } from '../contexts/AuthContext';

const Matchmaking: React.FC = () => {
  const { 
    isInQueue, 
    queueStatus, 
    currentGame,  // Remove this if not needed, or keep for debugging
    joinQueue, 
    leaveQueue 
  } = useGame();
  const { user } = useAuth();

  // Remove this early return - let parent component handle the conditional rendering
  // if (currentGame?.status === 'active') {
  //   return null; // GameBoard will be shown instead
  // }

  const handleJoinQueue = () => {
    joinQueue();
  };

  const handleLeaveQueue = () => {
    leaveQueue();
  };

  // Add debug logging to see what's happening
  console.log('🔍 Matchmaking component - isInQueue:', isInQueue);
  console.log('🔍 Matchmaking component - currentGame:', currentGame);

  return (
    <div className="card text-center">
      <div className="card-header">
        <h2 className="card-title">Matchmaking</h2>
        <p className="card-subtitle">
          Find an opponent and start playing!
        </p>
      </div>

      {!isInQueue ? (
        <div>
          <p className="mb-3">
            Welcome, <strong>{user?.username}</strong>! 
            {user?.isGuest && (
              <span className="text-secondary"> (Guest Player)</span>
            )}
          </p>
          
          <button 
            className="btn btn-primary btn-large"
            onClick={handleJoinQueue}
          >
            🎮 Find Match
          </button>

          {queueStatus && (
            <div className="mt-3">
              <p className="text-secondary">
                {queueStatus.playersWaiting > 0 
                  ? `${queueStatus.playersWaiting} player(s) waiting`
                  : 'No players currently waiting'
                }
              </p>
            </div>
          )}
        </div>
      ) : (
        <div>
          <div className="mb-3">
            <div className="spinner mx-auto mb-2"></div>
            <h3>Searching for opponent...</h3>
            <p className="text-secondary">
              Please wait while we find you a match
            </p>
          </div>

          {queueStatus && queueStatus.playersWaiting > 1 && (
            <div className="alert alert-info mb-3">
              {queueStatus.playersWaiting - 1} other player(s) in queue
            </div>
          )}

          <button 
            className="btn btn-secondary"
            onClick={handleLeaveQueue}
          >
            Cancel Search
          </button>
        </div>
      )}

      {user?.isGuest && (
        <div className="alert alert-info mt-3">
          <strong>Guest Mode:</strong> Your game statistics won't be saved. 
          <a href="/register" className="ml-1">Create an account</a> to track your progress!
        </div>
      )}
    </div>
  );
};

export default Matchmaking;
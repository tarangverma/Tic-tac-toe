import React from 'react';
import Leaderboard from '../components/Leaderboard';

const LeaderboardPage: React.FC = () => {
  return (
    <div className="container">
      <div className="text-center mb-4">
        <h1>🏆 Leaderboard</h1>
        <p className="text-secondary">
          See how you rank against other players worldwide
        </p>
      </div>

      <div style={{ maxWidth: '900px', margin: '0 auto' }}>
        <Leaderboard />
      </div>
    </div>
  );
};

export default LeaderboardPage;

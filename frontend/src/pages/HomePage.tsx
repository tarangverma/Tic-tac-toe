import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const HomePage: React.FC = () => {
  const { isAuthenticated, user } = useAuth();

  return (
    <div className="container">
      <div className="text-center mb-4">
        <h1 style={{ fontSize: '3rem', marginBottom: '1rem' }}>
          🎮 Tic-Tac-Toe Multiplayer
        </h1>
        <p style={{ fontSize: '1.2rem', color: 'var(--text-secondary)' }}>
          Challenge players from around the world in real-time matches!
        </p>
      </div>

      {isAuthenticated ? (
        <div className="card text-center" style={{ maxWidth: '600px', margin: '0 auto' }}>
          <h2>Welcome back, {user?.username}! 🎉</h2>
          {user?.isGuest ? (
            <div>
              <p className="mb-3">You're playing as a guest. Your stats won't be saved.</p>
              <div className="flex gap-2 justify-center">
                <Link to="/game" className="btn btn-primary">
                  🎮 Start Playing
                </Link>
                <Link to="/register" className="btn btn-secondary">
                  Create Account
                </Link>
              </div>
            </div>
          ) : (
            <div>
              <div className="mb-3">
                <div className="flex justify-center gap-4 mb-3">
                  <div className="text-center">
                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>
                      {user?.stats?.gamesPlayed || 0}
                    </div>
                    <div className="text-secondary">Games Played</div>
                  </div>
                  <div className="text-center">
                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--success-color)' }}>
                      {user?.stats?.wins || 0}
                    </div>
                    <div className="text-secondary">Wins</div>
                  </div>
                  <div className="text-center">
                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>
                      {user?.stats?.points || 0}
                    </div>
                    <div className="text-secondary">Points</div>
                  </div>
                </div>
                <div className="flex gap-2 justify-center">
                  <Link to="/game" className="btn btn-primary">
                    🎮 Play Now
                  </Link>
                  <Link to="/leaderboard" className="btn btn-secondary">
                    🏆 Leaderboard
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', maxWidth: '900px', margin: '0 auto' }}>
          <div className="card text-center">
            <h3 className="card-title">🚀 Quick Start</h3>
            <p className="card-subtitle mb-3">
              Jump right into the action without creating an account
            </p>
            <Link to="/guest" className="btn btn-primary w-full">
              Play as Guest
            </Link>
          </div>

          <div className="card text-center">
            <h3 className="card-title">📊 Track Progress</h3>
            <p className="card-subtitle mb-3">
              Create an account to save your stats and compete on the leaderboard
            </p>
            <Link to="/register" className="btn btn-primary w-full">
              Create Account
            </Link>
          </div>

          <div className="card text-center">
            <h3 className="card-title">🔐 Existing Player</h3>
            <p className="card-subtitle mb-3">
              Already have an account? Sign in to continue your journey
            </p>
            <Link to="/login" className="btn btn-primary w-full">
              Sign In
            </Link>
          </div>
        </div>
      )}

      <div className="mt-4">
        <div className="card" style={{ maxWidth: '800px', margin: '0 auto' }}>
          <h3 className="card-title text-center mb-3">🎯 How to Play</h3>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
            <div className="text-center">
              <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>1️⃣</div>
              <h4>Join Queue</h4>
              <p className="text-secondary">Click "Find Match" to join the matchmaking queue</p>
            </div>
            <div className="text-center">
              <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>2️⃣</div>
              <h4>Get Matched</h4>
              <p className="text-secondary">We'll find you an opponent and start the game</p>
            </div>
            <div className="text-center">
              <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>3️⃣</div>
              <h4>Play & Win</h4>
              <p className="text-secondary">Take turns placing X's and O's to get three in a row</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4">
        <div className="card" style={{ maxWidth: '600px', margin: '0 auto' }}>
          <h3 className="card-title text-center mb-3">✨ Features</h3>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            <li className="mb-2">🌐 Real-time multiplayer gameplay</li>
            <li className="mb-2">🎯 Smart matchmaking system</li>
            <li className="mb-2">🏆 Global leaderboard and rankings</li>
            <li className="mb-2">📱 Mobile-optimized PWA</li>
            <li className="mb-2">👥 Guest play and registered accounts</li>
            <li className="mb-2">📊 Detailed statistics tracking</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default HomePage;

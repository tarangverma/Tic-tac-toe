import React, { useState, useEffect } from 'react';
import { leaderboardAPI } from '../services/api';
import { type LeaderboardResponse, type LeaderboardEntry } from '../types';
import { useAuth } from '../contexts/AuthContext';

const Leaderboard: React.FC = () => {
  const [leaderboard, setLeaderboard] = useState<LeaderboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sortBy, setSortBy] = useState('points');
  const [currentPage, setCurrentPage] = useState(1);
  const { user } = useAuth();

  const fetchLeaderboard = async () => {
    try {
      setLoading(true);
      const data = await leaderboardAPI.getLeaderboard(10, sortBy, currentPage);
      setLeaderboard(data);
      setError('');
    } catch (err: any) {
      setError('Failed to load leaderboard');
      console.error('Leaderboard error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard();
  }, [sortBy, currentPage]);

  const handleSortChange = (newSortBy: string) => {
    setSortBy(newSortBy);
    setCurrentPage(1); // Reset to first page when sorting changes
  };

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const getRankDisplay = (rank: number) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return `#${rank}`;
  };

  if (loading) {
    return (
      <div className="card text-center">
        <div className="spinner mx-auto mb-2"></div>
        <p>Loading leaderboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card">
        <div className="alert alert-error">
          {error}
        </div>
        <button 
          className="btn btn-primary"
          onClick={fetchLeaderboard}
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!leaderboard) {
    return (
      <div className="card text-center">
        <p>No leaderboard data available</p>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">🏆 Leaderboard</h2>
        <p className="card-subtitle">
          Top players ranked by {sortBy}
        </p>
      </div>

      {/* User's rank display */}
      {user && !user.isGuest && leaderboard.userRank && (
        <div className="alert alert-info mb-3">
          <strong>Your Rank:</strong> #{leaderboard.userRank} in {sortBy}
        </div>
      )}

      {/* Sort options */}
      <div className="flex gap-2 mb-3">
        <button
          className={`btn btn-small ${sortBy === 'points' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => handleSortChange('points')}
        >
          Points
        </button>
        <button
          className={`btn btn-small ${sortBy === 'wins' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => handleSortChange('wins')}
        >
          Wins
        </button>
        <button
          className={`btn btn-small ${sortBy === 'winRate' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => handleSortChange('winRate')}
        >
          Win Rate
        </button>
        <button
          className={`btn btn-small ${sortBy === 'gamesPlayed' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => handleSortChange('gamesPlayed')}
        >
          Games
        </button>
      </div>

      {/* Leaderboard table */}
      <div className="table-container">
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid var(--border-color)' }}>
              <th style={{ padding: '12px 8px', textAlign: 'left' }}>Rank</th>
              <th style={{ padding: '12px 8px', textAlign: 'left' }}>Player</th>
              <th style={{ padding: '12px 8px', textAlign: 'center' }}>Games</th>
              <th style={{ padding: '12px 8px', textAlign: 'center' }}>W/L/D</th>
              <th style={{ padding: '12px 8px', textAlign: 'center' }}>Win Rate</th>
              <th style={{ padding: '12px 8px', textAlign: 'center' }}>Points</th>
            </tr>
          </thead>
          <tbody>
            {leaderboard.leaderboard.map((entry: LeaderboardEntry) => (
              <tr 
                key={entry.username}
                style={{ 
                  borderBottom: '1px solid var(--border-color)',
                  backgroundColor: entry.username === user?.username ? '#f0f8ff' : 'transparent'
                }}
              >
                <td style={{ padding: '12px 8px', fontWeight: 'bold' }}>
                  {getRankDisplay(entry.rank)}
                </td>
                <td style={{ padding: '12px 8px' }}>
                  <div>
                    <div style={{ fontWeight: '500' }}>{entry.username}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                      Since {formatDate(entry.memberSince)}
                    </div>
                  </div>
                </td>
                <td style={{ padding: '12px 8px', textAlign: 'center' }}>
                  {entry.stats.gamesPlayed}
                </td>
                <td style={{ padding: '12px 8px', textAlign: 'center' }}>
                  <span style={{ color: 'var(--success-color)' }}>{entry.stats.wins}</span>/
                  <span style={{ color: 'var(--error-color)' }}>{entry.stats.losses}</span>/
                  <span style={{ color: 'var(--warning-color)' }}>{entry.stats.draws}</span>
                </td>
                <td style={{ padding: '12px 8px', textAlign: 'center' }}>
                  {entry.stats.winRate}%
                </td>
                <td style={{ padding: '12px 8px', textAlign: 'center', fontWeight: 'bold' }}>
                  {entry.stats.points}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {leaderboard.pagination.totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 mt-3">
          <button
            className="btn btn-small btn-secondary"
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={!leaderboard.pagination.hasPrev}
          >
            Previous
          </button>
          
          <span className="text-secondary">
            Page {leaderboard.pagination.currentPage} of {leaderboard.pagination.totalPages}
          </span>
          
          <button
            className="btn btn-small btn-secondary"
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={!leaderboard.pagination.hasNext}
          >
            Next
          </button>
        </div>
      )}

      <div className="text-center mt-3">
        <p className="text-secondary">
          Total players: {leaderboard.pagination.totalUsers}
        </p>
      </div>
    </div>
  );
};

export default Leaderboard;

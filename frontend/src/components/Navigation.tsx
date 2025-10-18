import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Navigation: React.FC = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const location = useLocation();

  const isActive = (path: string) => {
    return location.pathname === path ? 'active' : '';
  };

  const handleLogout = () => {
    logout();
  };

  return (
    <nav className="nav">
      <div className="container">
        <div className="nav-content">
          <Link to="/" className="nav-brand">
            🎮 Tic-Tac-Toe
          </Link>

          <div className="nav-menu">
            {isAuthenticated ? (
              <>
                <Link to="/game" className={`nav-link ${isActive('/game')}`}>
                  Game
                </Link>
                <Link to="/leaderboard" className={`nav-link ${isActive('/leaderboard')}`}>
                  Leaderboard
                </Link>
                <div className="nav-user">
                  <span className="nav-link">
                    👋 {user?.username}
                    {user?.isGuest && (
                      <span className="text-secondary"> (Guest)</span>
                    )}
                  </span>
                  <button 
                    className="btn btn-small btn-secondary"
                    onClick={handleLogout}
                  >
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className={`nav-link ${isActive('/login')}`}>
                  Login
                </Link>
                <Link to="/register" className={`nav-link ${isActive('/register')}`}>
                  Register
                </Link>
                <Link to="/guest" className="btn btn-small btn-primary">
                  Play as Guest
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;

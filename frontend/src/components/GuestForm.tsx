import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Link, useNavigate } from 'react-router-dom';

const GuestForm: React.FC = () => {
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { guestLogin } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUsername(e.target.value);
    setError(''); // Clear error when user types
  };

  const validateUsername = () => {
    if (username.length < 3 || username.length > 15) {
      setError('Username must be between 3 and 15 characters for guests');
      return false;
    }

    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      setError('Username can only contain letters, numbers, and underscores');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateUsername()) {
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      await guestLogin(username);
      navigate('/game');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="card" style={{ maxWidth: '400px', margin: '0 auto' }}>
      <div className="card-header text-center">
        <h2 className="card-title">Play as Guest</h2>
        <p className="card-subtitle">Quick start - no registration required</p>
      </div>

      <div className="alert alert-info mb-3">
        <strong>Guest Mode:</strong> Your game statistics won't be saved. 
        Create an account to track your progress and compete on the leaderboard!
      </div>

      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="input-group">
          <label htmlFor="username" className="input-label">
            Choose a Username
          </label>
          <input
            type="text"
            id="username"
            name="username"
            className="input"
            value={username}
            onChange={handleChange}
            required
            disabled={isLoading}
            placeholder="Enter a username for this session"
            minLength={3}
            maxLength={15}
            pattern="[a-zA-Z0-9_]+"
            title="Username can only contain letters, numbers, and underscores"
          />
          <small className="text-secondary">
            This username is temporary and only for this session
          </small>
        </div>

        <button 
          type="submit" 
          className="btn btn-primary w-full"
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <span className="spinner"></span>
              Starting Game...
            </>
          ) : (
            '🎮 Start Playing'
          )}
        </button>
      </form>

      <div className="text-center mt-3">
        <p className="text-secondary">
          Want to save your progress?{' '}
          <Link to="/register" className="text-primary">
            Create an account
          </Link>
        </p>
        <p className="text-secondary mt-2">
          Already have an account?{' '}
          <Link to="/login" className="text-primary">
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  );
};

export default GuestForm;

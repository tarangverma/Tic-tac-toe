import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { GameProvider } from './contexts/GameContext';
import Navigation from './components/Navigation';
import HomePage from './pages/HomePage';
import GamePage from './pages/GamePage';
import LeaderboardPage from './pages/LeaderboardPage';
import LoginForm from './components/LoginForm';
import RegisterForm from './components/RegisterForm';
import GuestForm from './components/GuestForm';
import './index.css';

// Protected Route component
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // This will be handled by individual components that need authentication
  return <>{children}</>;
};

// Auth Route component (redirect if already authenticated)
const AuthRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // This will be handled by individual components
  return <>{children}</>;
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <GameProvider>
          <div className="app">
            <Navigation />
            
            <main style={{ flex: 1, paddingBottom: '2rem' }}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                
                {/* Auth routes */}
                <Route path="/login" element={
                  <div className="container" style={{ paddingTop: '2rem' }}>
                    <LoginForm />
                  </div>
                } />
                
                <Route path="/register" element={
                  <div className="container" style={{ paddingTop: '2rem' }}>
                    <RegisterForm />
                  </div>
                } />
                
                <Route path="/guest" element={
                  <div className="container" style={{ paddingTop: '2rem' }}>
                    <GuestForm />
                  </div>
                } />
                
                {/* Game routes */}
                <Route path="/game" element={
                  <ProtectedRoute>
                    <GamePage />
                  </ProtectedRoute>
                } />
                
                <Route path="/leaderboard" element={<LeaderboardPage />} />
                
                {/* Catch all route */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>

            <footer style={{ 
              textAlign: 'center', 
              padding: '1rem', 
              borderTop: '1px solid var(--border-color)',
              backgroundColor: 'var(--surface-color)',
              color: 'var(--text-secondary)'
            }}>
              <p>
                🎮 Tic-Tac-Toe Multiplayer | Built with React & Node.js
              </p>
            </footer>
          </div>
        </GameProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
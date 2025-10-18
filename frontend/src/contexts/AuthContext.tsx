import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { type User, type AuthResponse } from '../types';
import { authAPI } from '../services/api';
import socketService from '../services/socket';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
  guestLogin: (username: string) => Promise<void>;
  logout: () => void;
  updateUser: (userData: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Both guest and registered users are considered authenticated
  const isAuthenticated = !!user;

  // Initialize auth state from localStorage
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const storedToken = localStorage.getItem('token');
        const storedUser = localStorage.getItem('user');

        console.log("🔍 Auth Initialization:", {
          storedToken: !!storedToken,
          storedUser: !!storedUser
        });

        if (storedUser) {
          const userData = JSON.parse(storedUser);
          
          // For guest users, we might not have a token
          if (userData.isGuest) {
            console.log("🔍 Guest user found in storage:", userData);
            setUser(userData);
            // For guest users, we can use a dummy token or their user ID
            const guestToken = storedToken || userData.id || `guest_${Date.now()}`;
            setToken(guestToken);
            
            // Connect socket with guest token
            try {
              await socketService.connect(guestToken);
              console.log("✅ Socket connected for guest user");
            } catch (error) {
              console.error('Guest socket connection failed:', error);
            }
          } 
          // For registered users, validate token
          else if (storedToken) {
            try {
              const response = await authAPI.validateToken();
              if (response.valid) {
                setToken(storedToken);
                setUser(response.user);
                
                // Connect to socket
                await socketService.connect(storedToken);
                console.log("✅ Socket connected for registered user");
              } else {
                // Invalid token, clear storage
                console.log("❌ Token validation failed");
                localStorage.removeItem('token');
                localStorage.removeItem('user');
              }
            } catch (error) {
              console.error('Token validation failed:', error);
              localStorage.removeItem('token');
              localStorage.removeItem('user');
            }
          }
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
      } finally {
        setIsLoading(false);
        console.log("🔍 Auth initialization complete", { user, isAuthenticated });
      }
    };

    initializeAuth();
  }, []);

  const handleAuthSuccess = async (authResponse: AuthResponse) => {
    const { token: newToken, user: newUser } = authResponse;
    
    console.log("🔍 Handling auth success:", {
      hasToken: !!newToken,
      user: newUser,
      isGuest: newUser.isGuest
    });

    // For guest users, we might need to generate a token if not provided
    const effectiveToken = newToken || (newUser.isGuest ? newUser.id : null);
    
    if (effectiveToken) {
      localStorage.setItem('token', effectiveToken);
    }
    localStorage.setItem('user', JSON.stringify(newUser));
    
    // Update state
    setToken(effectiveToken);
    setUser(newUser);
    
    // Connect to socket
    try {
      if (effectiveToken) {
        await socketService.connect(effectiveToken);
        console.log("✅ Socket connected after auth success");
      } else {
        console.warn("⚠️ No token available for socket connection");
      }
    } catch (error) {
      console.error('Socket connection failed:', error);
    }
  };

  const login = async (username: string, password: string): Promise<void> => {
    try {
      console.log("🔍 Attempting login for:", username);
      const response = await authAPI.login(username, password);
      await handleAuthSuccess(response);
    } catch (error: any) {
      const message = error.response?.data?.error || 'Login failed';
      console.error('Login error:', error);
      throw new Error(message);
    }
  };

  const register = async (username: string, email: string, password: string): Promise<void> => {
    try {
      console.log("🔍 Attempting registration for:", username);
      const response = await authAPI.register(username, email, password);
      await handleAuthSuccess(response);
    } catch (error: any) {
      const message = error.response?.data?.error || 'Registration failed';
      console.error('Registration error:', error);
      throw new Error(message);
    }
  };

  const guestLogin = async (username: string): Promise<void> => {
    try {
      console.log("🔍 Attempting guest login for:", username);
      const response = await authAPI.guestLogin(username);
      
      // Ensure the guest user has isGuest flag set
      const guestUser = {
        ...response.user,
        isGuest: true
      };
      
      const guestResponse = {
        ...response,
        user: guestUser
      };
      
      await handleAuthSuccess(guestResponse);
    } catch (error: any) {
      const message = error.response?.data?.error || 'Guest login failed';
      console.error('Guest login error:', error);
      throw new Error(message);
    }
  };

  const logout = () => {
    console.log("🔍 Logging out user:", user?.username);
    
    // Call logout API for registered users
    if (user && !user.isGuest) {
      authAPI.logout().catch(console.error);
    }

    // Disconnect socket
    socketService.disconnect();

    // Clear storage and state
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    
    console.log("✅ User logged out successfully");
  };

  const updateUser = (userData: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...userData };
      console.log("🔍 Updating user:", updatedUser);
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
    }
  };

  // Debug effect to track auth state changes
  useEffect(() => {
    console.log("🔍 Auth State Updated:", {
      user: user ? { id: user.id, username: user.username, isGuest: user.isGuest } : null,
      token: token ? '***' + token.slice(-8) : null,
      isAuthenticated,
      isLoading
    });
  }, [user, token, isAuthenticated, isLoading]);

  const value: AuthContextType = {
    user,
    token,
    isLoading,
    isAuthenticated,
    login,
    register,
    guestLogin,
    logout,
    updateUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
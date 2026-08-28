import React, { createContext, useState, useEffect, useCallback } from 'react';
import authService from '../services/authService';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isMockSession, setIsMockSession] = useState(false);

  // Initialize session on application mount
  useEffect(() => {
    const initAuth = async () => {
      try {
        const storedToken = localStorage.getItem('token');
        if (storedToken) {
          if (storedToken.startsWith('mock-jwt-token-')) {
            setIsMockSession(true);
          }
          const currentUser = await authService.getCurrentUser();
          if (currentUser) {
            setUser(currentUser);
          }
        }
      } catch (err) {
        console.error('Session initialization error:', err);
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  // Standard Login action
  const login = useCallback(async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const { user: loggedInUser, isMock } = await authService.login(email, password);
      setUser(loggedInUser);
      setIsMockSession(!!isMock);
      return loggedInUser;
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Quick Demo Login for instant testing
  const demoLogin = useCallback(async (role = 'admin') => {
    setLoading(true);
    setError(null);
    try {
      const { user: demoUser, isMock } = await authService.demoLogin(role);
      setUser(demoUser);
      setIsMockSession(!!isMock);
      return demoUser;
    } catch (err) {
      setError(err.message || 'Demo login failed');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Logout action
  const logout = useCallback(async () => {
    setLoading(true);
    try {
      await authService.logout();
      setUser(null);
      setIsMockSession(false);
      setError(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const value = {
    user,
    role: user?.role || null,
    isAuthenticated: !!user,
    loading,
    error,
    isMockSession,
    login,
    demoLogin,
    logout,
    clearError,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

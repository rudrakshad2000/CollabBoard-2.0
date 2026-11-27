import React, { createContext, useContext, useState, useEffect } from 'react';
import * as authService from '../services/authService';

const AuthContext = createContext();

// Synchronously read stored user from localStorage on first render
const getStoredUser = () => {
  try {
    const storedUser = localStorage.getItem('collabboard_user');
    const storedToken = localStorage.getItem('token') || localStorage.getItem('collabboard_token');
    if (storedUser) {
      const parsed = JSON.parse(storedUser);
      if (storedToken && !parsed.token) {
        parsed.token = storedToken;
      }
      return parsed;
    }
  } catch (e) {
    console.error('Failed to read stored user:', e);
  }
  return null;
};

export const AuthProvider = ({ children }) => {
  // Initialize user synchronously so page reload never causes unauthenticated redirection
  const [user, setUser] = useState(getStoredUser);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const currentUser = getStoredUser();
    if (currentUser) {
      setUser(currentUser);
    }
    setLoading(false);
  }, []);

  const login = async (credentials) => {
    const res = await authService.login(credentials);
    if (res.data?.token) {
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('collabboard_token', res.data.token);
    }
    setUser(res.data);
    return res;
  };

  const register = async (userData) => {
    const res = await authService.register(userData);
    if (res.data?.token) {
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('collabboard_token', res.data.token);
    }
    setUser(res.data);
    return res;
  };

  const logout = () => {
    authService.logout();
    localStorage.removeItem('token');
    localStorage.removeItem('collabboard_token');
    localStorage.removeItem('collabboard_user');
    setUser(null);
  };

  const updateUser = (updatedData) => {
    setUser((prev) => {
      const merged = { ...prev, ...updatedData };
      if (merged.token) {
        localStorage.setItem('token', merged.token);
        localStorage.setItem('collabboard_token', merged.token);
      }
      localStorage.setItem('collabboard_user', JSON.stringify(merged));
      return merged;
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        loading,
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI, apiUtils } from '../services/api';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authLoading, setAuthLoading] = useState(false);

  // Initialize auth state from localStorage
  useEffect(() => {
    try {
      const savedUser = apiUtils.getCurrentUser();
      if (savedUser) {
        setUser(savedUser);
      }
    } catch (error) {
      console.error('Error loading user from localStorage:', error);
      apiUtils.clearUser();
    } finally {
      setLoading(false);
    }
  }, []);

  // Admin login
  const adminLogin = async (credentials) => {
    try {
      setAuthLoading(true);
      const userData = await authAPI.adminLogin(credentials);

      const userWithRole = {
        ...userData,
        role: 'ADMIN',
        type: 'admin'
      };

      setUser(userWithRole);
      apiUtils.saveUser(userWithRole);

      return userWithRole;
    } catch (error) {
      throw error;
    } finally {
      setAuthLoading(false);
    }
  };

  // Admin register
  const adminRegister = async (userData) => {
    try {
      setAuthLoading(true);
      const response = await authAPI.adminRegister(userData);

      const userWithRole = {
        ...response,
        role: 'ADMIN',
        type: 'admin'
      };

      setUser(userWithRole);
      apiUtils.saveUser(userWithRole);

      return userWithRole;
    } catch (error) {
      throw error;
    } finally {
      setAuthLoading(false);
    }
  };

  // Contestant login
  const contestantLogin = async (credentials) => {
    try {
      setAuthLoading(true);
      const userData = await authAPI.contestantLogin(credentials);

      const userWithRole = {
        ...userData,
        role: 'CONTESTANT',
        type: 'contestant'
      };

      setUser(userWithRole);
      apiUtils.saveUser(userWithRole);

      return userWithRole;
    } catch (error) {
      throw error;
    } finally {
      setAuthLoading(false);
    }
  };

  // Contestant register
  const contestantRegister = async (userData) => {
    try {
      setAuthLoading(true);
      const response = await authAPI.contestantRegister(userData);

      const userWithRole = {
        ...response,
        role: 'CONTESTANT',
        type: 'contestant'
      };

      setUser(userWithRole);
      apiUtils.saveUser(userWithRole);

      return userWithRole;
    } catch (error) {
      throw error;
    } finally {
      setAuthLoading(false);
    }
  };

  // Logout
  const logout = () => {
    setUser(null);
    apiUtils.clearUser();
    toast.success('Logged out successfully');
  };

  // Check if user is authenticated
  const isAuthenticated = () => {
    return user !== null;
  };

  // Check if user is admin
  const isAdmin = () => {
    return user?.role === 'ADMIN' || user?.type === 'admin';
  };

  // Check if user is contestant
  const isContestant = () => {
    return user?.role === 'CONTESTANT' || user?.type === 'contestant';
  };

  // Get user display name
  const getDisplayName = () => {
    if (!user) return '';
    return user.username || user.name || user.email || 'User';
  };

  // Get user ID
  const getUserId = () => {
    return user?.id;
  };

  // Update user data (for profile updates, etc.)
  const updateUser = (userData) => {
    const updatedUser = { ...user, ...userData };
    setUser(updatedUser);
    apiUtils.saveUser(updatedUser);
  };

  const value = {
    // State
    user,
    loading,
    authLoading,

    // Auth methods
    adminLogin,
    adminRegister,
    contestantLogin,
    contestantRegister,
    logout,

    // Helper methods
    isAuthenticated,
    isAdmin,
    isContestant,
    getDisplayName,
    getUserId,
    updateUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

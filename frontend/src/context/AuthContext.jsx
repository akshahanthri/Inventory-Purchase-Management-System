import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // 1. Initial check: verify token on mount
  useEffect(() => {
    const verifySession = async () => {
      const token = localStorage.getItem('token');
      const savedUser = localStorage.getItem('user');

      if (token && savedUser) {
        try {
          setUser(JSON.parse(savedUser));
          // Proactively verify token status with backend
          const res = await api.get('/auth/me');
          if (res.data.success) {
            setUser(res.data.user);
            localStorage.setItem('user', JSON.stringify(res.data.user));
          }
        } catch (error) {
          console.error('Failed to verify token on startup:', error.message);
          // Session expired or connection failed
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setUser(null);
        }
      }
      setLoading(false);
    };

    verifySession();
  }, []);

  // 2. Login execution
  const login = async (email, password) => {
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { email, password });
      if (res.data.success) {
        const { token, user: loggedUser } = res.data;
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(loggedUser));
        setUser(loggedUser);
        return { success: true };
      }
    } catch (error) {
      setUser(null);
      const msg = error.response?.data?.message || 'Login failed. Please verify credentials.';
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  };

  // 3. Logout execution
  const logout = async () => {
    setLoading(true);
    try {
      // Notify backend to audit-log the logout
      await api.post('/auth/logout');
    } catch (error) {
      // Swallowed: client-side teardown occurs regardless
      console.warn('Backend logout sync failed:', error.message);
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setUser(null);
      setLoading(false);
    }
  };

  // Helper check to check if Admin role
  const isAdmin = () => {
    return user && user.role === 'Admin';
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, isAdmin }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be consumed inside an AuthProvider container.');
  }
  return context;
};

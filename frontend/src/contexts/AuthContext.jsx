import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../config/api';

const AuthContext = createContext(null);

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
  const [accessToken, setAccessToken] = useState(() => localStorage.getItem('accessToken'));

  // Fetch current user profile
  const fetchCurrentUser = useCallback(async () => {
    try {
      const response = await api.get('/users/me');
      const userData = response.data.data.user;
      setUser(userData);
      // Update localStorage with fresh user data
      localStorage.setItem('user', JSON.stringify(userData));
      return userData;
    } catch (error) {
      // If unauthorized, clear everything
      if (error.response?.status === 401) {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('user');
        setUser(null);
        setAccessToken(null);
      }
      throw error;
    }
  }, []);

  // Check if user is authenticated on mount and page refresh
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('accessToken');
      const storedUser = localStorage.getItem('user');

      if (token) {
        try {
          // Try to fetch current user to verify token is still valid
          await fetchCurrentUser();
          setAccessToken(token);
        } catch (error) {
          // Token invalid or expired, try to refresh
          try {
            const refreshResponse = await api.post('/auth/refresh');
            const newToken = refreshResponse.data.data.accessToken;
            localStorage.setItem('accessToken', newToken);
            setAccessToken(newToken);
            // Fetch user with new token
            await fetchCurrentUser();
          } catch (refreshError) {
            // Refresh failed, clear everything
            localStorage.removeItem('accessToken');
            localStorage.removeItem('user');
            setUser(null);
            setAccessToken(null);
          }
        }
      } else if (storedUser) {
        // No token but user data exists, clear it
        localStorage.removeItem('user');
        setUser(null);
      }
      setLoading(false);
    };

    checkAuth();
  }, [fetchCurrentUser]);

  const login = async (email, password) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      const { user: userData, accessToken: token } = response.data.data;

      // Store token and user data
      localStorage.setItem('accessToken', token);
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
      setAccessToken(token);

      return { success: true, user: userData };
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Login failed. Please try again.';
      return {
        success: false,
        error: errorMessage,
      };
    }
  };

  const register = async (userData) => {
    try {
      const response = await api.post('/auth/register', userData);
      const { user: newUser, accessToken: token } = response.data.data;

      // Store token and user data
      localStorage.setItem('accessToken', token);
      localStorage.setItem('user', JSON.stringify(newUser));
      setUser(newUser);
      setAccessToken(token);

      return { success: true, user: newUser };
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Registration failed. Please try again.';
      return {
        success: false,
        error: errorMessage,
      };
    }
  };

  const logout = async () => {
    try {
      // Call logout endpoint to clear refresh token on server
      await api.post('/auth/logout');
    } catch (error) {
      // Even if logout fails, clear local storage
      console.error('Logout error:', error);
    } finally {
      // Always clear local storage and state
      localStorage.removeItem('accessToken');
      localStorage.removeItem('user');
      setUser(null);
      setAccessToken(null);
    }
  };

  const refreshToken = async () => {
    try {
      const response = await api.post('/auth/refresh');
      const { accessToken: token } = response.data.data;
      localStorage.setItem('accessToken', token);
      setAccessToken(token);
      return token;
    } catch (error) {
      // Refresh failed, logout user
      await logout();
      throw error;
    }
  };

  const value = {
    user,
    accessToken,
    loading,
    login,
    register,
    logout,
    refreshToken,
    fetchCurrentUser,
    isAuthenticated: !!user,
    isPatient: user?.role === 'Patient',
    isDoctor: user?.role === 'Doctor',
    isAdmin: user?.role === 'Admin',
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

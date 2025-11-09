import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, LoginCredentials, ApiResponse, AuthResponse } from '../types';
import apiClient from '../config/api';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
  refreshToken: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const isAuthenticated = !!user;

  // Initialize auth state from localStorage
  useEffect(() => {
    const initializeAuth = () => {
      const token = localStorage.getItem('auth_token');
      const userData = localStorage.getItem('user');

      if (token && userData) {
        try {
          const parsedUser = JSON.parse(userData);
          setUser(parsedUser);
        } catch (error) {
          console.error('Error parsing user data:', error);
          localStorage.removeItem('auth_token');
          localStorage.removeItem('user');
        }
      }
      setIsLoading(false);
    };

    initializeAuth();
  }, []);

  const login = async (credentials: LoginCredentials): Promise<void> => {
    try {
      setIsLoading(true);
      const response = await apiClient.post<AuthResponse>('/auth/login', credentials);

      console.log(response);
      if (response && response.data && response.data.user && response.data.token) {
        const { user: userData, token } = response.data;

        // Store auth data
        localStorage.setItem('auth_token', token);
        localStorage.setItem('user', JSON.stringify(userData));

        // Update state
        setUser(userData);
      } else {
        throw new Error('Login failed - invalid response structure');
      }
    } catch (error: any) {
      console.error('Login error:', error);
      throw new Error(error.message || error.response?.data?.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  const logout = (): void => {
    // Clear auth data
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');

    // Update state
    setUser(null);

    // Optional: Call logout endpoint
    apiClient.post('/auth/logout').catch(console.error);
  };

  const refreshToken = async (): Promise<void> => {
    try {
      const response = await apiClient.post<ApiResponse<{ token: string }>>('/auth/refresh');

      if (response && response.data && response.data.success && response.data.data) {
        const { token } = response.data.data;

        // Update stored token
        localStorage.setItem('auth_token', token);

        // Note: refresh endpoint only returns token, user data stays the same
      }
    } catch (error) {
      console.error('Token refresh error:', error);
      logout(); // Force logout on refresh failure
    }
  };

  const value: AuthContextType = {
    user,
    isAuthenticated,
    isLoading,
    login,
    logout,
    refreshToken,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
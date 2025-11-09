import { useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';

const TOKEN_REFRESH_INTERVAL = 15 * 60 * 1000; // 15 minutes

export const useTokenRefresh = () => {
  const { isAuthenticated, refreshToken } = useAuth();
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isAuthenticated) {
      // Set up automatic token refresh
      intervalRef.current = setInterval(() => {
        refreshToken().catch(console.error);
      }, TOKEN_REFRESH_INTERVAL);

      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
      };
    }
  }, [isAuthenticated, refreshToken]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);
};
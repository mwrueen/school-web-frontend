import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import analyticsService, { AnalyticsDashboard, PopularPage, PopularContent, EngagementMetrics, RealTimeAnalytics } from '../services/analyticsService';

/**
 * Hook for tracking page views automatically
 */
export const usePageTracking = (pageTitle?: string) => {
  const location = useLocation();

  useEffect(() => {
    // Track page view when location changes
    analyticsService.trackPageView(pageTitle, {
      path: location.pathname,
      search: location.search
    });
  }, [location, pageTitle]);
};

/**
 * Hook for manual analytics tracking
 */
export const useAnalytics = () => {
  return {
    trackPageView: analyticsService.trackPageView.bind(analyticsService),
    trackContentView: analyticsService.trackContentView.bind(analyticsService),
    trackDownload: analyticsService.trackDownload.bind(analyticsService),
    trackSearch: analyticsService.trackSearch.bind(analyticsService),
    trackFormSubmit: analyticsService.trackFormSubmit.bind(analyticsService),
  };
};

/**
 * Hook for analytics dashboard data (admin only)
 */
export const useAnalyticsDashboard = (days: number = 30) => {
  const [data, setData] = useState<AnalyticsDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const dashboardData = await analyticsService.getDashboard(days);
      setData(dashboardData);
    } catch (err) {
      setError('Failed to load analytics data');
      console.error('Analytics dashboard error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [days]);

  return { data, loading, error, refetch: fetchData };
};

/**
 * Hook for popular pages data
 */
export const usePopularPages = (days: number = 30, limit: number = 10) => {
  const [data, setData] = useState<PopularPage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        const pages = await analyticsService.getPopularPages(days, limit);
        setData(pages);
      } catch (err) {
        setError('Failed to load popular pages');
        console.error('Popular pages error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [days, limit]);

  return { data, loading, error };
};

/**
 * Hook for real-time analytics
 */
export const useRealTimeAnalytics = (refreshInterval: number = 30000) => {
  const [data, setData] = useState<RealTimeAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setError(null);
        const realTimeData = await analyticsService.getRealTimeAnalytics();
        setData(realTimeData);
        setLoading(false);
      } catch (err) {
        setError('Failed to load real-time data');
        console.error('Real-time analytics error:', err);
        setLoading(false);
      }
    };

    // Initial fetch
    fetchData();

    // Set up interval for real-time updates
    const interval = setInterval(fetchData, refreshInterval);

    return () => clearInterval(interval);
  }, [refreshInterval]);

  return { data, loading, error };
};
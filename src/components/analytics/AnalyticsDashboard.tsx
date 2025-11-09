import React, { useState, useEffect } from 'react';
import analyticsService, { AnalyticsDashboard as DashboardData } from '../../services/analyticsService';

interface AnalyticsDashboardProps {
  className?: string;
}

const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ className = '' }) => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState(30);

  useEffect(() => {
    fetchDashboardData();
  }, [selectedPeriod]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      const dashboardData = await analyticsService.getDashboard(selectedPeriod);
      setData(dashboardData);
    } catch (err) {
      setError('Failed to load analytics data');
      console.error('Analytics dashboard error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className={`p-6 ${className}`}>
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white p-6 rounded-lg shadow">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-8 bg-gray-200 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`p-6 ${className}`}>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">{error}</p>
          <button
            onClick={fetchDashboardData}
            className="mt-2 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className={`p-6 ${className}`}>
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h1>
        <select
          value={selectedPeriod}
          onChange={(e) => setSelectedPeriod(Number(e.target.value))}
          className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value={7}>Last 7 days</option>
          <option value={30}>Last 30 days</option>
          <option value={90}>Last 90 days</option>
        </select>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-500 mb-2">Total Views</h3>
          <p className="text-3xl font-bold text-blue-600">{data.engagement_metrics.total_views.toLocaleString()}</p>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-500 mb-2">Unique Sessions</h3>
          <p className="text-3xl font-bold text-green-600">{data.engagement_metrics.unique_sessions.toLocaleString()}</p>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-500 mb-2">Avg Views/Session</h3>
          <p className="text-3xl font-bold text-purple-600">{data.engagement_metrics.avg_views_per_session}</p>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-500 mb-2">Views (24h)</h3>
          <p className="text-3xl font-bold text-orange-600">{data.real_time.views_last_24h.toLocaleString()}</p>
        </div>
      </div>

      {/* Charts and Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Popular Pages */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Popular Pages</h3>
          <div className="space-y-3">
            {data.popular_pages.slice(0, 5).map((page, index) => (
              <div key={index} className="flex justify-between items-center">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {page.page_title || page.page_url}
                  </p>
                  <p className="text-xs text-gray-500 truncate">{page.page_url}</p>
                </div>
                <span className="ml-2 px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded">
                  {page.views} views
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Popular Content */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Popular Content</h3>
          <div className="space-y-3">
            {data.popular_content.slice(0, 5).map((content, index) => (
              <div key={index} className="flex justify-between items-center">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {content.content_title}
                  </p>
                  <p className="text-xs text-gray-500 capitalize">{content.content_type}</p>
                </div>
                <span className="ml-2 px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded">
                  {content.views} views
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Referrers */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Referrers</h3>
          <div className="space-y-3">
            {data.engagement_metrics.top_referrers.slice(0, 5).map((referrer, index) => (
              <div key={index} className="flex justify-between items-center">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {referrer.referrer || 'Direct'}
                  </p>
                </div>
                <span className="ml-2 px-2 py-1 text-xs font-medium bg-purple-100 text-purple-800 rounded">
                  {referrer.count} visits
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Download Stats */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Popular Downloads</h3>
          <div className="space-y-3">
            {data.download_stats.slice(0, 5).map((download, index) => (
              <div key={index} className="flex justify-between items-center">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {download.file_name}
                  </p>
                  <p className="text-xs text-gray-500 uppercase">{download.file_type}</p>
                </div>
                <span className="ml-2 px-2 py-1 text-xs font-medium bg-orange-100 text-orange-800 rounded">
                  {download.downloads} downloads
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Real-time Data */}
      <div className="mt-8 bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Real-time Activity</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-600">{data.real_time.active_sessions}</p>
            <p className="text-sm text-gray-500">Active Sessions (30 min)</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">{data.real_time.views_last_24h}</p>
            <p className="text-sm text-gray-500">Views (24 hours)</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-purple-600">{data.real_time.top_pages_today.length}</p>
            <p className="text-sm text-gray-500">Active Pages Today</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;
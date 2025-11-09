import React, { useState, useEffect } from 'react';
import { DashboardData } from '../../types';
import { dashboardService } from '../../services/dashboardService';
import StatsCard from '../../components/dashboard/StatsCard';
import ScheduleOverview from '../../components/dashboard/ScheduleOverview';
import PendingTasks from '../../components/dashboard/PendingTasks';
import RecentActivities from '../../components/dashboard/RecentActivities';
import QuickActions from '../../components/dashboard/QuickActions';

const DashboardPage: React.FC = () => {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const data = await dashboardService.getDashboardData();
        setDashboardData(data);
        setError(null);
      } catch (err) {
        setError('Failed to load dashboard data');
        console.error('Dashboard data fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !dashboardData) {
    return (
      <div className="text-center py-12">
        <div className="text-red-600 mb-4">
          <span className="text-4xl block mb-2">⚠️</span>
          <p className="text-lg">{error || 'Failed to load dashboard'}</p>
        </div>
        <button 
          onClick={() => window.location.reload()}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-1">Welcome back! Here's what's happening today.</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-500">Last updated</p>
          <p className="text-sm font-medium">{new Date().toLocaleString()}</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total Students"
          value={dashboardData.stats.total_students}
          color="blue"
          icon="👥"
        />
        <StatsCard
          title="Total Classes"
          value={dashboardData.stats.total_classes}
          color="green"
          icon="🏫"
        />
        <StatsCard
          title="Total Teachers"
          value={dashboardData.stats.total_teachers}
          color="purple"
          icon="👨‍🏫"
        />
        <StatsCard
          title="Pending Tasks"
          value={dashboardData.stats.pending_tasks}
          color="red"
          icon="📋"
        />
      </div>

      {/* Quick Actions */}
      <QuickActions actions={dashboardData.quick_actions} />

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Schedule Overview */}
        <ScheduleOverview schedule={dashboardData.today_schedule} />

        {/* Pending Tasks */}
        <PendingTasks tasks={dashboardData.pending_tasks} />
      </div>

      {/* Recent Activities */}
      <RecentActivities activities={dashboardData.recent_activities} />
    </div>
  );
};

export default DashboardPage;
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import AnalyticsDashboard from '../AnalyticsDashboard';
import analyticsService from '../../../services/analyticsService';

// Mock the analytics service
jest.mock('../../../services/analyticsService');
const mockAnalyticsService = analyticsService as jest.Mocked<typeof analyticsService>;

const mockDashboardData = {
  popular_pages: [
    { page_url: '/api/public/home', page_title: 'Home Page', views: 150 },
    { page_url: '/api/public/announcements', page_title: 'Announcements', views: 120 },
  ],
  popular_content: [
    { content_id: '1', content_type: 'announcement', content_title: 'School Holiday Notice', views: 85 },
    { content_id: '2', content_type: 'event', content_title: 'Sports Day 2024', views: 72 },
  ],
  page_views_over_time: [
    { date: '2024-01-01', views: 45 },
    { date: '2024-01-02', views: 52 },
  ],
  engagement_metrics: {
    total_views: 1250,
    unique_sessions: 320,
    avg_views_per_session: 3.9,
    top_referrers: [
      { referrer: 'https://google.com', count: 45 },
      { referrer: 'https://facebook.com', count: 23 },
    ],
    period_days: 30,
  },
  download_stats: [
    { file_name: 'syllabus.pdf', file_type: 'pdf', downloads: 34 },
    { file_name: 'admission_form.doc', file_type: 'doc', downloads: 28 },
  ],
  real_time: {
    views_last_24h: 156,
    active_sessions: 12,
    top_pages_today: [
      { page_url: '/api/public/home', page_title: 'Home Page', views: 45 },
    ],
  },
};

describe('AnalyticsDashboard', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders loading state initially', () => {
    mockAnalyticsService.getDashboard.mockImplementation(() => new Promise(() => {}));
    
    render(<AnalyticsDashboard />);
    
    // Check for loading skeleton (the title is not shown during loading)
    expect(document.querySelector('.animate-pulse')).toBeInTheDocument();
  });

  it('renders dashboard data when loaded successfully', async () => {
    mockAnalyticsService.getDashboard.mockResolvedValue(mockDashboardData);
    
    render(<AnalyticsDashboard />);
    
    await waitFor(() => {
      expect(screen.getByText('Analytics Dashboard')).toBeInTheDocument();
    });

    // Check key metrics
    expect(screen.getByText('1,250')).toBeInTheDocument(); // Total views
    expect(screen.getByText('320')).toBeInTheDocument(); // Unique sessions
    expect(screen.getByText('3.9')).toBeInTheDocument(); // Avg views per session
    expect(screen.getAllByText('156')).toHaveLength(2); // Views 24h appears twice (in metrics and real-time)

    // Check popular pages
    expect(screen.getByText('Home Page')).toBeInTheDocument();
    expect(screen.getByText('150 views')).toBeInTheDocument();

    // Check popular content
    expect(screen.getByText('School Holiday Notice')).toBeInTheDocument();
    expect(screen.getByText('85 views')).toBeInTheDocument();

    // Check download stats
    expect(screen.getByText('syllabus.pdf')).toBeInTheDocument();
    expect(screen.getByText('34 downloads')).toBeInTheDocument();

    // Check real-time data
    expect(screen.getByText('12')).toBeInTheDocument(); // Active sessions
    expect(screen.getByText('Active Sessions (30 min)')).toBeInTheDocument();
  });

  it('renders error state when data loading fails', async () => {
    mockAnalyticsService.getDashboard.mockRejectedValue(new Error('API Error'));
    
    render(<AnalyticsDashboard />);
    
    await waitFor(() => {
      expect(screen.getByText('Failed to load analytics data')).toBeInTheDocument();
    });

    expect(screen.getByText('Retry')).toBeInTheDocument();
  });

  it('calls getDashboard with correct parameters', async () => {
    mockAnalyticsService.getDashboard.mockResolvedValue(mockDashboardData);
    
    render(<AnalyticsDashboard />);
    
    await waitFor(() => {
      expect(mockAnalyticsService.getDashboard).toHaveBeenCalledWith(30);
    });
  });

  it('updates data when period selection changes', async () => {
    mockAnalyticsService.getDashboard.mockResolvedValue(mockDashboardData);
    
    render(<AnalyticsDashboard />);
    
    await waitFor(() => {
      expect(mockAnalyticsService.getDashboard).toHaveBeenCalledWith(30);
    });

    // Change period to 7 days
    const select = screen.getByDisplayValue('Last 30 days');
    select.dispatchEvent(new Event('change', { bubbles: true }));
    (select as HTMLSelectElement).value = '7';
    select.dispatchEvent(new Event('change', { bubbles: true }));

    await waitFor(() => {
      expect(mockAnalyticsService.getDashboard).toHaveBeenCalledWith(7);
    });
  });

  it('applies custom className', () => {
    mockAnalyticsService.getDashboard.mockResolvedValue(mockDashboardData);
    
    const { container } = render(<AnalyticsDashboard className="custom-class" />);
    
    expect(container.firstChild).toHaveClass('custom-class');
  });

  it('handles empty data gracefully', async () => {
    const emptyData = {
      ...mockDashboardData,
      popular_pages: [],
      popular_content: [],
      download_stats: [],
    };
    
    mockAnalyticsService.getDashboard.mockResolvedValue(emptyData);
    
    render(<AnalyticsDashboard />);
    
    await waitFor(() => {
      expect(screen.getByText('Analytics Dashboard')).toBeInTheDocument();
    });

    // Should still render sections even with empty data
    expect(screen.getByText('Popular Pages')).toBeInTheDocument();
    expect(screen.getByText('Popular Content')).toBeInTheDocument();
    expect(screen.getByText('Popular Downloads')).toBeInTheDocument();
  });
});
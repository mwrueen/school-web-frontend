import api from '../config/api';

export interface AnalyticsEvent {
  event_type: 'page_view' | 'content_view' | 'download' | 'search' | 'form_submit';
  page_title?: string;
  metadata?: Record<string, any>;
}

export interface PopularPage {
  page_url: string;
  page_title: string;
  views: number;
}

export interface PopularContent {
  content_id: string;
  content_type: string;
  content_title: string;
  views: number;
}

export interface EngagementMetrics {
  total_views: number;
  unique_sessions: number;
  avg_views_per_session: number;
  top_referrers: Array<{
    referrer: string;
    count: number;
  }>;
  period_days: number;
}

export interface RealTimeAnalytics {
  views_last_24h: number;
  active_sessions: number;
  top_pages_today: PopularPage[];
}

export interface AnalyticsDashboard {
  popular_pages: PopularPage[];
  popular_content: PopularContent[];
  page_views_over_time: Array<{
    date: string;
    views: number;
  }>;
  engagement_metrics: EngagementMetrics;
  download_stats: Array<{
    file_name: string;
    file_type: string;
    downloads: number;
  }>;
  real_time: RealTimeAnalytics;
}

class AnalyticsService {
  /**
   * Track an analytics event
   */
  async track(event: AnalyticsEvent): Promise<void> {
    try {
      await api.post('/analytics/track', event);
    } catch (error) {
      // Silently fail - analytics shouldn't break the user experience
      console.warn('Analytics tracking failed:', error);
    }
  }

  /**
   * Track a page view
   */
  async trackPageView(pageTitle?: string, metadata?: Record<string, any>): Promise<void> {
    return this.track({
      event_type: 'page_view',
      page_title: pageTitle || document.title,
      metadata
    });
  }

  /**
   * Track content view (announcements, events, etc.)
   */
  async trackContentView(
    contentId: string | number,
    contentType: string,
    contentTitle: string,
    metadata?: Record<string, any>
  ): Promise<void> {
    return this.track({
      event_type: 'content_view',
      page_title: contentTitle,
      metadata: {
        content_id: contentId,
        content_type: contentType,
        content_title: contentTitle,
        ...metadata
      }
    });
  }

  /**
   * Track file download
   */
  async trackDownload(
    fileName: string,
    fileType: string,
    fileSize?: number,
    metadata?: Record<string, any>
  ): Promise<void> {
    return this.track({
      event_type: 'download',
      metadata: {
        file_name: fileName,
        file_type: fileType,
        file_size: fileSize,
        ...metadata
      }
    });
  }

  /**
   * Track search
   */
  async trackSearch(query: string, resultsCount?: number, metadata?: Record<string, any>): Promise<void> {
    return this.track({
      event_type: 'search',
      metadata: {
        search_query: query,
        results_count: resultsCount,
        ...metadata
      }
    });
  }

  /**
   * Track form submission
   */
  async trackFormSubmit(formName: string, metadata?: Record<string, any>): Promise<void> {
    return this.track({
      event_type: 'form_submit',
      metadata: {
        form_name: formName,
        ...metadata
      }
    });
  }

  // Admin analytics methods
  
  /**
   * Get analytics dashboard data (admin only)
   */
  async getDashboard(days: number = 30): Promise<AnalyticsDashboard> {
    const response = await api.get(`/analytics/dashboard?days=${days}`);
    return response.data;
  }

  /**
   * Get popular pages (admin only)
   */
  async getPopularPages(days: number = 30, limit: number = 10): Promise<PopularPage[]> {
    const response = await api.get(`/analytics/popular-pages?days=${days}&limit=${limit}`);
    return response.data;
  }

  /**
   * Get popular content (admin only)
   */
  async getPopularContent(days: number = 30, limit: number = 10): Promise<PopularContent[]> {
    const response = await api.get(`/analytics/popular-content?days=${days}&limit=${limit}`);
    return response.data;
  }

  /**
   * Get engagement metrics (admin only)
   */
  async getEngagementMetrics(days: number = 30): Promise<EngagementMetrics> {
    const response = await api.get(`/analytics/engagement-metrics?days=${days}`);
    return response.data;
  }

  /**
   * Get real-time analytics (admin only)
   */
  async getRealTimeAnalytics(): Promise<RealTimeAnalytics> {
    const response = await api.get('/analytics/real-time');
    return response.data;
  }
}

export default new AnalyticsService();
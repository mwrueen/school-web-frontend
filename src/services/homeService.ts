import { apiClient } from '../config/api';
import { HomePageData, ApiResponse } from '../types';

export const homeService = {
  async getHomePageData(): Promise<HomePageData> {
    try {
      const response = await apiClient.get<ApiResponse<HomePageData>>('/public/home');
      
      // With the new interceptor, response.data will already contain the extracted data
      if (response.data && response.data.success && response.data.data) {
        return response.data.data;
      } else {
        throw new Error(response.data?.message || 'Failed to fetch home page data');
      }
    } catch (error) {
      console.error('Error fetching home page data:', error);
      // Return fallback data if API fails
      return {
        announcements: [],
        events: [],
        featured_achievements: []
      };
    }
  }
};

export default homeService;
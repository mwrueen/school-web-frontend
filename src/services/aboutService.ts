import { ApiResponse, AboutPageData } from '../types';
import { apiClient } from '../config/api';

export const aboutService = {
  getAboutData: async (): Promise<AboutPageData> => {
    const response = await apiClient.get<ApiResponse<AboutPageData>>('/public/about');
    if (response.data && response.data.success && response.data.data) {
      return response.data.data;
    }
    throw new Error(response.data?.message || 'Failed to fetch about data');
  }
};
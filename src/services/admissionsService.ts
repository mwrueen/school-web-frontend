import { apiClient } from '../config/api';
import { ApiResponse, AdmissionsData } from '../types';

export const admissionsService = {
  /**
   * Get all admissions data including process, deadlines, schedules, fees, forms, and FAQs
   */
  getAdmissionsData: async (): Promise<AdmissionsData> => {
    const response = await apiClient.get<ApiResponse<AdmissionsData>>('/public/admissions');
    
    if (!response.data || !response.data.success || !response.data.data) {
      throw new Error(response.data?.message || 'Failed to fetch admissions data');
    }
    
    return response.data.data;
  },

  /**
   * Download admission form by ID
   */
  downloadForm: async (formId: number): Promise<Blob> => {
    const response = await apiClient.get(`/public/admissions/forms/${formId}/download`, {
      responseType: 'blob'
    });
    
    return response.data;
  },

  /**
   * Get fee structure for specific grade levels
   */
  getFeeStructure: async (gradeLevel?: string): Promise<AdmissionsData['fee_structure']> => {
    const params = gradeLevel ? { grade_level: gradeLevel } : {};
    const response = await apiClient.get<ApiResponse<{ fee_structure: AdmissionsData['fee_structure'] }>>('/public/admissions/fees', { params });
    
    if (!response.data || !response.data.success || !response.data.data) {
      throw new Error(response.data?.message || 'Failed to fetch fee structure');
    }
    
    return response.data.data.fee_structure;
  },

  /**
   * Get FAQs by category
   */
  getFAQs: async (category?: string): Promise<AdmissionsData['faqs']> => {
    const params = category ? { category } : {};
    const response = await apiClient.get<ApiResponse<{ faqs: AdmissionsData['faqs'] }>>('/public/admissions/faqs', { params });
    
    if (!response.data || !response.data.success || !response.data.data) {
      throw new Error(response.data?.message || 'Failed to fetch FAQs');
    }
    
    return response.data.data.faqs;
  }
};

export default admissionsService;
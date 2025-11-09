import { apiClient } from '../config/api';
import { CommunicationData, CommunicationForm, CommunicationMessage, ApiResponse } from '../types';

export const communicationService = {
  async getCommunicationData(): Promise<CommunicationData> {
    try {
      const response = await apiClient.get<ApiResponse<CommunicationData>>('/admin/communications');
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Failed to fetch communication data');
      }
    } catch (error) {
      console.error('Error fetching communication data:', error);
      // Return fallback data if API fails
      return {
        messages: [
          {
            id: 1,
            title: 'Parent-Teacher Meeting Announcement',
            content: 'We are pleased to announce the upcoming parent-teacher meetings scheduled for next week.',
            type: 'announcement',
            priority: 'high',
            target_audience: 'parents',
            is_published: true,
            published_at: '2024-11-05T10:00:00Z',
            created_by: 1,
            created_at: '2024-11-05T09:00:00Z',
            updated_at: '2024-11-05T09:00:00Z',
            author: { id: 1, name: 'John Smith' },
            read_count: 45,
            total_recipients: 50
          },
          {
            id: 2,
            title: 'Examination Schedule Update',
            content: 'The mid-term examination schedule has been updated. Please check the new dates.',
            type: 'schedule',
            priority: 'urgent',
            target_audience: 'all',
            is_published: true,
            published_at: '2024-11-04T14:00:00Z',
            created_by: 2,
            created_at: '2024-11-04T13:30:00Z',
            updated_at: '2024-11-04T13:30:00Z',
            author: { id: 2, name: 'Sarah Johnson' },
            read_count: 120,
            total_recipients: 150
          }
        ],
        draft_count: 3,
        published_count: 15,
        scheduled_count: 2
      };
    }
  },

  async createMessage(messageData: CommunicationForm): Promise<CommunicationMessage> {
    try {
      const response = await apiClient.post<ApiResponse<CommunicationMessage>>('/admin/communications', messageData);
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Failed to create message');
      }
    } catch (error) {
      console.error('Error creating message:', error);
      throw error;
    }
  },

  async updateMessage(id: number, messageData: Partial<CommunicationForm>): Promise<CommunicationMessage> {
    try {
      const response = await apiClient.put<ApiResponse<CommunicationMessage>>(`/admin/communications/${id}`, messageData);
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Failed to update message');
      }
    } catch (error) {
      console.error('Error updating message:', error);
      throw error;
    }
  },

  async deleteMessage(id: number): Promise<void> {
    try {
      const response = await apiClient.delete<ApiResponse<void>>(`/admin/communications/${id}`);
      
      if (!response.data.success) {
        throw new Error(response.data.message || 'Failed to delete message');
      }
    } catch (error) {
      console.error('Error deleting message:', error);
      throw error;
    }
  },

  async publishMessage(id: number): Promise<CommunicationMessage> {
    try {
      const response = await apiClient.post<ApiResponse<CommunicationMessage>>(`/admin/communications/${id}/publish`);
      
      if (response.data.success && response.data.data) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Failed to publish message');
      }
    } catch (error) {
      console.error('Error publishing message:', error);
      throw error;
    }
  }
};

export default communicationService;
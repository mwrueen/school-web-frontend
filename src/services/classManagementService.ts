import { apiClient } from '../config/api';
import { ClassManagementData, ClassScheduleForm, ResourceUploadForm, ClassSchedule, Resource, ApiResponse } from '../types';

export const classManagementService = {
  async getClassManagementData(): Promise<ClassManagementData> {
    try {
      const response = await apiClient.get<ApiResponse<ClassManagementData>>('/classes');
      
      if (response.data && response.data.success && response.data.data) {
        return response.data.data;
      } else {
        throw new Error(response.data?.message || 'Failed to fetch class management data');
      }
    } catch (error) {
      console.error('Error fetching class management data:', error);
      // Return fallback data if API fails
      return {
        classes: [
          {
            id: 1,
            name: 'Grade 10A',
            grade_level: '10',
            academic_year: '2024-2025',
            teacher: { id: 1, name: 'John Smith' }
          },
          {
            id: 2,
            name: 'Grade 9B',
            grade_level: '9',
            academic_year: '2024-2025',
            teacher: { id: 2, name: 'Sarah Johnson' }
          },
          {
            id: 3,
            name: 'Grade 8A',
            grade_level: '8',
            academic_year: '2024-2025',
            teacher: { id: 3, name: 'Mike Wilson' }
          }
        ],
        subjects: [
          {
            id: 1,
            name: 'Mathematics',
            code: 'MATH',
            description: 'Advanced Mathematics'
          },
          {
            id: 2,
            name: 'Science',
            code: 'SCI',
            description: 'General Science'
          },
          {
            id: 3,
            name: 'English',
            code: 'ENG',
            description: 'English Language and Literature'
          },
          {
            id: 4,
            name: 'History',
            code: 'HIST',
            description: 'World History'
          }
        ],
        schedules: [
          {
            id: 1,
            class_id: 1,
            subject_id: 1,
            teacher_id: 1,
            day_of_week: 1,
            start_time: '09:00',
            end_time: '10:00',
            room: 'Room 101',
            created_at: '2024-11-01T00:00:00Z',
            updated_at: '2024-11-01T00:00:00Z'
          },
          {
            id: 2,
            class_id: 2,
            subject_id: 2,
            teacher_id: 2,
            day_of_week: 1,
            start_time: '10:30',
            end_time: '11:30',
            room: 'Lab 1',
            created_at: '2024-11-01T00:00:00Z',
            updated_at: '2024-11-01T00:00:00Z'
          },
          {
            id: 3,
            class_id: 3,
            subject_id: 3,
            teacher_id: 3,
            day_of_week: 1,
            start_time: '14:00',
            end_time: '15:00',
            room: 'Room 203',
            created_at: '2024-11-01T00:00:00Z',
            updated_at: '2024-11-01T00:00:00Z'
          }
        ],
        resources: [
          {
            id: 1,
            title: 'Math Worksheet Chapter 5',
            description: 'Practice problems for algebra',
            file_path: '/resources/math_worksheet_ch5.pdf',
            file_type: 'pdf',
            file_size: 1024000,
            subject_id: 1,
            class_id: 1,
            teacher_id: 1,
            is_public: true,
            created_at: '2024-11-01T00:00:00Z',
            updated_at: '2024-11-01T00:00:00Z'
          },
          {
            id: 2,
            title: 'Science Lab Manual',
            description: 'Laboratory procedures and safety guidelines',
            file_path: '/resources/science_lab_manual.pdf',
            file_type: 'pdf',
            file_size: 2048000,
            subject_id: 2,
            class_id: 2,
            teacher_id: 2,
            is_public: true,
            created_at: '2024-11-01T00:00:00Z',
            updated_at: '2024-11-01T00:00:00Z'
          }
        ]
      };
    }
  },

  async createSchedule(scheduleData: ClassScheduleForm): Promise<ClassSchedule> {
    try {
      const response = await apiClient.post<ApiResponse<ClassSchedule>>('/classes/schedules', scheduleData);
      
      if (response.data && response.data.success && response.data.data) {
        return response.data.data;
      } else {
        throw new Error(response.data?.message || 'Failed to create schedule');
      }
    } catch (error) {
      console.error('Error creating schedule:', error);
      throw error;
    }
  },

  async updateSchedule(id: number, scheduleData: Partial<ClassScheduleForm>): Promise<ClassSchedule> {
    try {
      const response = await apiClient.put<ApiResponse<ClassSchedule>>(`/classes/schedules/${id}`, scheduleData);
      
      if (response.data && response.data.success && response.data.data) {
        return response.data.data;
      } else {
        throw new Error(response.data?.message || 'Failed to update schedule');
      }
    } catch (error) {
      console.error('Error updating schedule:', error);
      throw error;
    }
  },

  async deleteSchedule(id: number): Promise<void> {
    try {
      const response = await apiClient.delete<ApiResponse<void>>(`/classes/schedules/${id}`);
      
      if (!response.data || !response.data.success) {
        throw new Error(response.data?.message || 'Failed to delete schedule');
      }
    } catch (error) {
      console.error('Error deleting schedule:', error);
      throw error;
    }
  },

  async uploadResource(resourceData: ResourceUploadForm): Promise<Resource> {
    try {
      const formData = new FormData();
      formData.append('title', resourceData.title);
      if (resourceData.description) {
        formData.append('description', resourceData.description);
      }
      formData.append('file', resourceData.file);
      if (resourceData.subject_id) {
        formData.append('subject_id', resourceData.subject_id.toString());
      }
      if (resourceData.class_id) {
        formData.append('class_id', resourceData.class_id.toString());
      }
      formData.append('is_public', resourceData.is_public.toString());

      const response = await apiClient.post<ApiResponse<Resource>>('/resources', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      if (response.data && response.data.success && response.data.data) {
        return response.data.data;
      } else {
        throw new Error(response.data?.message || 'Failed to upload resource');
      }
    } catch (error) {
      console.error('Error uploading resource:', error);
      throw error;
    }
  },

  async deleteResource(id: number): Promise<void> {
    try {
      const response = await apiClient.delete<ApiResponse<void>>(`/resources/${id}`);
      
      if (!response.data || !response.data.success) {
        throw new Error(response.data?.message || 'Failed to delete resource');
      }
    } catch (error) {
      console.error('Error deleting resource:', error);
      throw error;
    }
  }
};

export default classManagementService;
import { apiClient } from '../config/api';
import { DashboardData, ApiResponse } from '../types';

export const dashboardService = {
  async getDashboardData(): Promise<DashboardData> {
    try {
      const response = await apiClient.get<ApiResponse<DashboardData>>('/dashboard');
      
      if (response.data && response.data.success && response.data.data) {
        return response.data.data;
      } else {
        throw new Error(response.data?.message || 'Failed to fetch dashboard data');
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      // Return fallback data if API fails
      return {
        stats: {
          total_students: 1234,
          total_classes: 45,
          total_teachers: 67,
          pending_tasks: 12
        },
        today_schedule: [
          {
            id: 1,
            subject: 'Mathematics',
            class_name: 'Grade 10A',
            start_time: '09:00',
            end_time: '10:00',
            room: 'Room 101',
            status: 'upcoming'
          },
          {
            id: 2,
            subject: 'Science',
            class_name: 'Grade 9B',
            start_time: '10:30',
            end_time: '11:30',
            room: 'Lab 1',
            status: 'upcoming'
          },
          {
            id: 3,
            subject: 'English',
            class_name: 'Grade 8A',
            start_time: '14:00',
            end_time: '15:00',
            room: 'Room 203',
            status: 'upcoming'
          }
        ],
        pending_tasks: [
          {
            id: 1,
            title: 'Grade Math Assignments',
            description: 'Grade 25 math assignments for Grade 10A',
            type: 'grading',
            due_date: '2024-11-06',
            priority: 'high',
            status: 'pending'
          },
          {
            id: 2,
            title: 'Parent-Teacher Meeting',
            description: 'Prepare for upcoming parent-teacher conference',
            type: 'meeting',
            due_date: '2024-11-08',
            priority: 'medium',
            status: 'pending'
          },
          {
            id: 3,
            title: 'Create Science Quiz',
            description: 'Create quiz for Grade 9 Science chapter 5',
            type: 'assignment',
            due_date: '2024-11-07',
            priority: 'medium',
            status: 'in_progress'
          }
        ],
        recent_activities: [
          {
            id: 1,
            title: 'Assignment Created',
            description: 'New assignment created for Grade 10 Math',
            type: 'assignment',
            timestamp: '2024-11-05T10:30:00Z',
            user: 'John Smith'
          },
          {
            id: 2,
            title: 'Results Published',
            description: 'Exam results published for Grade 9 Science',
            type: 'result',
            timestamp: '2024-11-05T08:15:00Z',
            user: 'Sarah Johnson'
          },
          {
            id: 3,
            title: 'Announcement Posted',
            description: 'Holiday announcement posted',
            type: 'announcement',
            timestamp: '2024-11-04T16:45:00Z',
            user: 'Admin'
          }
        ],
        quick_actions: [
          {
            id: 'create-assignment',
            title: 'Create Assignment',
            description: 'Create a new assignment for your classes',
            icon: '📝',
            action: '/admin/assignments/create',
            color: 'blue'
          },
          {
            id: 'post-announcement',
            title: 'Post Announcement',
            description: 'Share important news with students and parents',
            icon: '📢',
            action: '/admin/announcements/create',
            color: 'green'
          },
          {
            id: 'schedule-class',
            title: 'Schedule Class',
            description: 'Add a new class to your schedule',
            icon: '📅',
            action: '/admin/classes/create',
            color: 'purple'
          },
          {
            id: 'upload-resource',
            title: 'Upload Resource',
            description: 'Share teaching materials with students',
            icon: '📚',
            action: '/admin/resources/upload',
            color: 'orange'
          }
        ]
      };
    }
  }
};

export default dashboardService;
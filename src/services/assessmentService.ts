import { apiClient } from '../config/api';
import { AssessmentData, AssignmentForm, Assignment, GradeEntry, AssignmentSubmission, ApiResponse } from '../types';

export const assessmentService = {
  async getAssessmentData(): Promise<AssessmentData> {
    try {
      const response = await apiClient.get<ApiResponse<AssessmentData>>('/assignments');
      
      if (response.data && response.data.success && response.data.data) {
        return response.data.data;
      } else {
        throw new Error(response.data?.message || 'Failed to fetch assessment data');
      }
    } catch (error) {
      console.error('Error fetching assessment data:', error);
      // Return fallback data if API fails
      return {
        assignments: [
          {
            id: 1,
            title: 'Math Chapter 5 Homework',
            description: 'Complete exercises 1-20 from chapter 5',
            class_id: 1,
            subject_id: 1,
            teacher_id: 1,
            due_date: '2024-11-10',
            max_points: 100,
            assignment_type: 'homework',
            status: 'published',
            created_at: '2024-11-01T00:00:00Z',
            updated_at: '2024-11-01T00:00:00Z',
            submissions_count: 25,
            graded_count: 15
          },
          {
            id: 2,
            title: 'Science Lab Report',
            description: 'Write a detailed report on the chemistry experiment',
            class_id: 2,
            subject_id: 2,
            teacher_id: 2,
            due_date: '2024-11-12',
            max_points: 50,
            assignment_type: 'project',
            status: 'published',
            created_at: '2024-11-02T00:00:00Z',
            updated_at: '2024-11-02T00:00:00Z',
            submissions_count: 20,
            graded_count: 20
          }
        ],
        submissions: [
          {
            id: 1,
            assignment_id: 1,
            student_id: 1,
            submission_text: 'Completed all exercises',
            submitted_at: '2024-11-08T10:00:00Z',
            grade: 85,
            feedback: 'Good work, but check problem 15',
            graded_at: '2024-11-09T14:00:00Z',
            graded_by: 1,
            status: 'graded',
            student: { id: 1, name: 'John Doe' }
          },
          {
            id: 2,
            assignment_id: 1,
            student_id: 2,
            submission_text: 'Homework completed',
            submitted_at: '2024-11-09T16:00:00Z',
            status: 'submitted',
            student: { id: 2, name: 'Jane Smith' }
          }
        ],
        analytics: {
          total_assignments: 15,
          pending_grading: 10,
          average_grade: 82.5,
          completion_rate: 87.5,
          grade_distribution: [
            { grade_range: '90-100', count: 8 },
            { grade_range: '80-89', count: 12 },
            { grade_range: '70-79', count: 5 },
            { grade_range: '60-69', count: 2 },
            { grade_range: 'Below 60', count: 1 }
          ],
          recent_submissions: []
        }
      };
    }
  },

  async createAssignment(assignmentData: AssignmentForm): Promise<Assignment> {
    try {
      const response = await apiClient.post<ApiResponse<Assignment>>('/assignments', assignmentData);
      
      if (response.data && response.data.success && response.data.data) {
        return response.data.data;
      } else {
        throw new Error(response.data?.message || 'Failed to create assignment');
      }
    } catch (error) {
      console.error('Error creating assignment:', error);
      throw error;
    }
  },

  async updateAssignment(id: number, assignmentData: Partial<AssignmentForm>): Promise<Assignment> {
    try {
      const response = await apiClient.put<ApiResponse<Assignment>>(`/assignments/${id}`, assignmentData);
      
      if (response.data && response.data.success && response.data.data) {
        return response.data.data;
      } else {
        throw new Error(response.data?.message || 'Failed to update assignment');
      }
    } catch (error) {
      console.error('Error updating assignment:', error);
      throw error;
    }
  },

  async deleteAssignment(id: number): Promise<void> {
    try {
      const response = await apiClient.delete<ApiResponse<void>>(`/assignments/${id}`);
      
      if (!response.data || !response.data.success) {
        throw new Error(response.data?.message || 'Failed to delete assignment');
      }
    } catch (error) {
      console.error('Error deleting assignment:', error);
      throw error;
    }
  },

  async gradeSubmission(gradeData: GradeEntry): Promise<AssignmentSubmission> {
    try {
      const response = await apiClient.post<ApiResponse<AssignmentSubmission>>('/assignments/submissions/grade', gradeData);
      
      if (response.data && response.data.success && response.data.data) {
        return response.data.data;
      } else {
        throw new Error(response.data?.message || 'Failed to grade submission');
      }
    } catch (error) {
      console.error('Error grading submission:', error);
      throw error;
    }
  },

  async getSubmissions(assignmentId: number): Promise<AssignmentSubmission[]> {
    try {
      const response = await apiClient.get<ApiResponse<AssignmentSubmission[]>>(`/assignments/${assignmentId}/submissions`);
      
      if (response.data && response.data.success && response.data.data) {
        return response.data.data;
      } else {
        throw new Error(response.data?.message || 'Failed to fetch submissions');
      }
    } catch (error) {
      console.error('Error fetching submissions:', error);
      throw error;
    }
  }
};

export default assessmentService;
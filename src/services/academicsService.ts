import { apiClient } from '../config/api';
import {
  ApiResponse,
  CurriculumData,
  ExaminationData,
  CalendarData,
  SyllabusData,
  Subject,
} from '../types';

export const academicsService = {
  /**
   * Get curriculum information with optional grade level filtering
   */
  getCurriculum: async (gradeLevel?: string, academicYear?: string): Promise<CurriculumData> => {
    const params = new URLSearchParams();
    if (gradeLevel) params.append('grade_level', gradeLevel);
    if (academicYear) params.append('academic_year', academicYear);
    
    const response = await apiClient.get<ApiResponse<CurriculumData>>(`/public/academics/curriculum?${params.toString()}`);
    
    if (!response.data || !response.data.success || !response.data.data) {
      throw new Error(response.data?.message || 'Failed to fetch curriculum data');
    }
    
    return response.data.data;
  },

  /**
   * Get examination schedules and policies
   */
  getExaminations: async (academicYear?: string, upcoming?: boolean): Promise<ExaminationData> => {
    const params = new URLSearchParams();
    if (academicYear) params.append('academic_year', academicYear);
    if (upcoming) params.append('upcoming', 'true');
    
    const response = await apiClient.get<ApiResponse<ExaminationData>>(`/public/academics/examinations?${params.toString()}`);
    
    if (!response.data || !response.data.success || !response.data.data) {
      throw new Error(response.data?.message || 'Failed to fetch examination data');
    }
    
    return response.data.data;
  },

  /**
   * Get academic calendar
   */
  getCalendar: async (year?: number, month?: number, academicYear?: string): Promise<CalendarData> => {
    const params = new URLSearchParams();
    if (year) params.append('year', year.toString());
    if (month) params.append('month', month.toString());
    if (academicYear) params.append('academic_year', academicYear);
    
    const response = await apiClient.get<ApiResponse<CalendarData>>(`/public/academics/calendar?${params.toString()}`);
    
    if (!response.data || !response.data.success || !response.data.data) {
      throw new Error(response.data?.message || 'Failed to fetch calendar data');
    }
    
    return response.data.data;
  },

  /**
   * Get syllabus files with filtering options
   */
  getSyllabus: async (gradeLevel?: string, subjectId?: number, academicYear?: string): Promise<SyllabusData> => {
    const params = new URLSearchParams();
    if (gradeLevel) params.append('grade_level', gradeLevel);
    if (subjectId) params.append('subject_id', subjectId.toString());
    if (academicYear) params.append('academic_year', academicYear);
    
    const response = await apiClient.get<ApiResponse<SyllabusData>>(`/public/academics/syllabus?${params.toString()}`);
    
    if (!response.data || !response.data.success || !response.data.data) {
      throw new Error(response.data?.message || 'Failed to fetch syllabus data');
    }
    
    return response.data.data;
  },

  /**
   * Get available grade levels
   */
  getGradeLevels: async (): Promise<string[]> => {
    const response = await apiClient.get<ApiResponse<string[]>>('/public/academics/grade-levels');
    
    if (!response.data || !response.data.success || !response.data.data) {
      throw new Error(response.data?.message || 'Failed to fetch grade levels');
    }
    
    return response.data.data;
  },

  /**
   * Get available academic years
   */
  getAcademicYears: async (): Promise<string[]> => {
    const response = await apiClient.get<ApiResponse<string[]>>('/public/academics/academic-years');
    
    if (!response.data || !response.data.success || !response.data.data) {
      throw new Error(response.data?.message || 'Failed to fetch academic years');
    }
    
    return response.data.data;
  },

  /**
   * Get subjects for a specific grade level
   */
  getSubjects: async (gradeLevel?: string): Promise<Subject[]> => {
    const params = new URLSearchParams();
    if (gradeLevel) params.append('grade_level', gradeLevel);
    
    const response = await apiClient.get<ApiResponse<Subject[]>>(`/public/academics/subjects?${params.toString()}`);
    
    if (!response.data || !response.data.success || !response.data.data) {
      throw new Error(response.data?.message || 'Failed to fetch subjects');
    }
    
    return response.data.data;
  },
};

export default academicsService;
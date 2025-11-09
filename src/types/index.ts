// Common types for the application

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'teacher';
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: Record<string, string[]>;
}

// Extended response type for intercepted API responses
export interface InterceptedApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
  status: number;
  statusText: string;
  headers: any;
  config: any;
  request?: any;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface Announcement {
  id: number;
  title: string;
  content: string;
  type: 'news' | 'notice' | 'result';
  is_public: boolean;
  published_at: string;
  created_at: string;
  updated_at: string;
}

export interface Event {
  id: number;
  title: string;
  description: string;
  event_date: string;
  location: string;
  type: 'academic' | 'cultural' | 'sports';
  created_at: string;
  updated_at: string;
}

export interface HomePageData {
  announcements: Announcement[];
  events: Event[];
  featured_achievements: Announcement[];
}

export interface FacultyMember {
  id: number;
  name: string;
  position: string;
  department: string;
  email: string;
  phone?: string;
  bio: string;
  image?: string;
  qualifications: string[];
}

export interface Facility {
  id: number;
  name: string;
  description: string;
  image: string;
  category: 'academic' | 'sports' | 'infrastructure' | 'technology';
}

export interface AboutPageData {
  history: string;
  mission: string;
  vision: string;
  values: string[];
  faculty: FacultyMember[];
  facilities: Facility[];
}

// Academic types
export interface Subject {
  id: number;
  name: string;
  code: string;
  description: string;
  credits?: number;
  classes?: ClassInfo[];
}

export interface ClassInfo {
  id: number;
  name: string;
  grade_level: string;
  academic_year: string;
  teacher?: {
    id: number;
    name: string;
  };
}

export interface CurriculumData {
  curriculum: Record<string, Subject[]>;
  available_grades: string[];
}

export interface ExaminationSchedule {
  id: number;
  title: string;
  description: string;
  event_date: string;
  location: string;
  type: string;
}

export interface ExaminationPolicies {
  general_policies: string[];
  grading_system: Record<string, string>;
  examination_types: Record<string, string>;
  important_dates: string[];
}

export interface ExaminationData {
  schedules: ExaminationSchedule[];
  policies: ExaminationPolicies;
}

export interface CalendarEvent {
  id: number;
  title: string;
  description: string;
  event_date: string;
  location: string;
  type: string;
}

export interface CalendarMonth {
  year: number;
  month: number;
  month_name: string;
  events: CalendarEvent[];
}

export interface CalendarData {
  calendar: CalendarMonth[];
  total_events: number;
}

export interface SyllabusFile {
  id: number;
  title: string;
  description: string;
  file_type: string;
  file_size?: number;
  download_url: string;
  updated_at: string;
}

export interface SyllabusData {
  syllabus: Record<string, Record<string, SyllabusFile[]>>;
  available_grades: string[];
}

// Admissions types
export interface AdmissionStep {
  id: number;
  step_number: number;
  title: string;
  description: string;
  requirements: string[];
  estimated_duration: string;
  is_completed?: boolean;
}

export interface AdmissionDeadline {
  id: number;
  title: string;
  description: string;
  deadline_date: string;
  is_important: boolean;
  grade_levels: string[];
}

export interface AdmissionSchedule {
  id: number;
  event_title: string;
  description: string;
  event_date: string;
  start_time: string;
  end_time: string;
  location: string;
  grade_levels: string[];
  is_mandatory: boolean;
}

export interface FeeStructureItem {
  id: number;
  category: string;
  description: string;
  amount: number;
  currency: string;
  grade_levels: string[];
  is_mandatory: boolean;
  payment_schedule: string;
}

export interface AdmissionForm {
  id: number;
  title: string;
  description: string;
  file_type: string;
  file_size: number;
  download_url: string;
  grade_levels: string[];
  is_required: boolean;
  updated_at: string;
}

export interface FAQItem {
  id: number;
  question: string;
  answer: string;
  category: string;
  order: number;
}

export interface AdmissionsData {
  admission_process: AdmissionStep[];
  deadlines: AdmissionDeadline[];
  schedules: AdmissionSchedule[];
  fee_structure: FeeStructureItem[];
  forms: AdmissionForm[];
  faqs: FAQItem[];
  available_grades: string[];
}

// Dashboard types
export interface DashboardStats {
  total_students: number;
  total_classes: number;
  total_teachers: number;
  pending_tasks: number;
}

export interface ScheduleItem {
  id: number;
  subject: string;
  class_name: string;
  start_time: string;
  end_time: string;
  room?: string;
  status: 'upcoming' | 'ongoing' | 'completed';
}

export interface PendingTask {
  id: number;
  title: string;
  description: string;
  type: 'assignment' | 'grading' | 'meeting' | 'other';
  due_date: string;
  priority: 'high' | 'medium' | 'low';
  status: 'pending' | 'in_progress';
}

export interface RecentActivity {
  id: number;
  title: string;
  description: string;
  type: 'assignment' | 'announcement' | 'result' | 'meeting';
  timestamp: string;
  user?: string;
}

export interface QuickAction {
  id: string;
  title: string;
  description: string;
  icon: string;
  action: string;
  color: string;
}

export interface DashboardData {
  stats: DashboardStats;
  today_schedule: ScheduleItem[];
  pending_tasks: PendingTask[];
  recent_activities: RecentActivity[];
  quick_actions: QuickAction[];
}

// Class Management types
export interface ClassSchedule {
  id: number;
  class_id: number;
  subject_id: number;
  teacher_id: number;
  day_of_week: number; // 0-6 (Sunday-Saturday)
  start_time: string;
  end_time: string;
  room?: string;
  created_at: string;
  updated_at: string;
  class?: ClassInfo;
  subject?: Subject;
  teacher?: {
    id: number;
    name: string;
  };
}

export interface ClassScheduleForm {
  class_id: number;
  subject_id: number;
  day_of_week: number;
  start_time: string;
  end_time: string;
  room?: string;
}

export interface Resource {
  id: number;
  title: string;
  description?: string;
  file_path: string;
  file_type: string;
  file_size: number;
  subject_id?: number;
  class_id?: number;
  teacher_id: number;
  is_public: boolean;
  created_at: string;
  updated_at: string;
  subject?: Subject;
  class?: ClassInfo;
  teacher?: {
    id: number;
    name: string;
  };
}

export interface ResourceUploadForm {
  title: string;
  description?: string;
  file: File;
  subject_id?: number;
  class_id?: number;
  is_public: boolean;
}

export interface ClassManagementData {
  classes: ClassInfo[];
  subjects: Subject[];
  schedules: ClassSchedule[];
  resources: Resource[];
}

// Assessment types
export interface Assignment {
  id: number;
  title: string;
  description: string;
  class_id: number;
  subject_id: number;
  teacher_id: number;
  due_date: string;
  max_points: number;
  assignment_type: 'homework' | 'quiz' | 'exam' | 'project';
  status: 'draft' | 'published' | 'closed';
  created_at: string;
  updated_at: string;
  class?: ClassInfo;
  subject?: Subject;
  teacher?: {
    id: number;
    name: string;
  };
  submissions_count?: number;
  graded_count?: number;
}

export interface AssignmentForm {
  title: string;
  description: string;
  class_id: number;
  subject_id: number;
  due_date: string;
  max_points: number;
  assignment_type: 'homework' | 'quiz' | 'exam' | 'project';
}

export interface AssignmentSubmission {
  id: number;
  assignment_id: number;
  student_id: number;
  submission_text?: string;
  file_path?: string;
  submitted_at: string;
  grade?: number;
  feedback?: string;
  graded_at?: string;
  graded_by?: number;
  status: 'submitted' | 'graded' | 'late';
  student?: {
    id: number;
    name: string;
  };
}

export interface GradeEntry {
  submission_id: number;
  grade: number;
  feedback?: string;
}

export interface AssessmentAnalytics {
  total_assignments: number;
  pending_grading: number;
  average_grade: number;
  completion_rate: number;
  grade_distribution: {
    grade_range: string;
    count: number;
  }[];
  recent_submissions: AssignmentSubmission[];
}

export interface AssessmentData {
  assignments: Assignment[];
  submissions: AssignmentSubmission[];
  analytics: AssessmentAnalytics;
}

// Communication types
export interface CommunicationMessage {
  id: number;
  title: string;
  content: string;
  type: 'announcement' | 'notice' | 'schedule' | 'alert';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  target_audience: 'all' | 'students' | 'parents' | 'teachers' | 'specific_class';
  class_ids?: number[];
  is_published: boolean;
  scheduled_at?: string;
  published_at?: string;
  created_by: number;
  created_at: string;
  updated_at: string;
  author?: {
    id: number;
    name: string;
  };
  read_count?: number;
  total_recipients?: number;
}

export interface CommunicationForm {
  title: string;
  content: string;
  type: 'announcement' | 'notice' | 'schedule' | 'alert';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  target_audience: 'all' | 'students' | 'parents' | 'teachers' | 'specific_class';
  class_ids?: number[];
  scheduled_at?: string;
}

export interface CommunicationData {
  messages: CommunicationMessage[];
  draft_count: number;
  published_count: number;
  scheduled_count: number;
}
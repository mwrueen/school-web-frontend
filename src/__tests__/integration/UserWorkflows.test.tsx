import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

// Mock react-router-dom
jest.mock('react-router-dom', () => ({
  BrowserRouter: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Link: ({ children, to }: { children: React.ReactNode; to: string }) => <a href={to}>{children}</a>,
  useNavigate: () => jest.fn(),
  useLocation: () => ({ pathname: '/' }),
}));

import { AuthProvider } from '../../contexts/AuthContext';
import App from '../../App';

// Mock API services
jest.mock('../../services/homeService');
jest.mock('../../services/academicsService');
jest.mock('../../services/admissionsService');
jest.mock('../../services/dashboardService');
jest.mock('../../services/classManagementService');
jest.mock('../../services/assessmentService');

const mockHomeService = require('../../services/homeService');
const mockAcademicsService = require('../../services/academicsService');
const mockAdmissionsService = require('../../services/admissionsService');
const mockDashboardService = require('../../services/dashboardService');
const mockClassManagementService = require('../../services/classManagementService');
const mockAssessmentService = require('../../services/assessmentService');

// Mock data
const mockAnnouncements = [
  {
    id: 1,
    title: 'Welcome Back to School',
    content: 'We are excited to welcome all students back for the new academic year.',
    type: 'news',
    published_at: '2024-01-15T10:00:00Z',
  },
  {
    id: 2,
    title: 'Exam Schedule Released',
    content: 'The mid-term examination schedule has been published.',
    type: 'notice',
    published_at: '2024-01-10T14:30:00Z',
  },
];

const mockEvents = [
  {
    id: 1,
    title: 'Science Fair',
    description: 'Annual science fair showcasing student projects',
    event_date: '2024-02-15',
    location: 'Main Auditorium',
    type: 'academic',
  },
  {
    id: 2,
    title: 'Sports Day',
    description: 'Inter-house sports competition',
    event_date: '2024-02-20',
    location: 'Sports Ground',
    type: 'sports',
  },
];

const mockUser = {
  id: 1,
  name: 'John Teacher',
  email: 'john@school.edu',
  role: 'teacher',
};

const mockClasses = [
  {
    id: 1,
    name: 'Grade 9 Mathematics',
    code: 'MATH9A',
    grade_level: 9,
    section: 'A',
    teacher_id: 1,
    students_count: 25,
  },
];

const mockAssignments = [
  {
    id: 1,
    title: 'Algebra Homework',
    description: 'Complete exercises 1-10 from chapter 3',
    class_id: 1,
    subject_id: 1,
    due_date: '2024-02-01',
    status: 'published',
  },
];

// Test wrapper component
const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div>
    <AuthProvider>
      {children}
    </AuthProvider>
  </div>
);

describe('User Workflows Integration Tests', () => {
  beforeEach(() => {
    // Reset all mocks
    jest.clearAllMocks();
    
    // Setup default mock implementations
    mockHomeService.getAnnouncements.mockResolvedValue({
      data: { data: mockAnnouncements }
    });
    mockHomeService.getEvents.mockResolvedValue({
      data: { data: mockEvents }
    });
    mockHomeService.getQuickLinks.mockResolvedValue({
      data: { data: [] }
    });
    
    mockAcademicsService.getCurriculum.mockResolvedValue({
      data: { data: [] }
    });
    mockAcademicsService.getExamSchedules.mockResolvedValue({
      data: { data: [] }
    });
    mockAcademicsService.getAcademicCalendar.mockResolvedValue({
      data: { data: [] }
    });
    
    mockAdmissionsService.getAdmissionProcess.mockResolvedValue({
      data: { data: [] }
    });
    mockAdmissionsService.getDeadlines.mockResolvedValue({
      data: { data: [] }
    });
    mockAdmissionsService.getFeeStructure.mockResolvedValue({
      data: { data: [] }
    });
    
    mockDashboardService.getDashboardData.mockResolvedValue({
      data: { data: { schedule: [], tasks: [], stats: {} } }
    });
    
    mockClassManagementService.getClasses.mockResolvedValue({
      data: { data: mockClasses }
    });
    
    mockAssessmentService.getAssignments.mockResolvedValue({
      data: { data: mockAssignments }
    });
  });

  describe('Public Website Navigation', () => {
    test('user can navigate through public pages', async () => {
      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      // Should start on home page
      await waitFor(() => {
        expect(screen.getByText('Welcome Back to School')).toBeInTheDocument();
      });

      // Navigate to About page
      const aboutLink = screen.getByRole('link', { name: /about/i });
      fireEvent.click(aboutLink);

      await waitFor(() => {
        expect(window.location.pathname).toBe('/about');
      });

      // Navigate to Academics page
      const academicsLink = screen.getByRole('link', { name: /academics/i });
      fireEvent.click(academicsLink);

      await waitFor(() => {
        expect(window.location.pathname).toBe('/academics');
      });

      // Navigate to Admissions page
      const admissionsLink = screen.getByRole('link', { name: /admissions/i });
      fireEvent.click(admissionsLink);

      await waitFor(() => {
        expect(window.location.pathname).toBe('/admissions');
      });
    });

    test('user can search and filter announcements', async () => {
      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText('Welcome Back to School')).toBeInTheDocument();
        expect(screen.getByText('Exam Schedule Released')).toBeInTheDocument();
      });

      // Test search functionality if available
      const searchInput = screen.queryByPlaceholderText(/search/i);
      if (searchInput) {
        await userEvent.type(searchInput, 'exam');
        
        await waitFor(() => {
          expect(screen.getByText('Exam Schedule Released')).toBeInTheDocument();
          expect(screen.queryByText('Welcome Back to School')).not.toBeInTheDocument();
        });
      }
    });

    test('user can view event details', async () => {
      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText('Science Fair')).toBeInTheDocument();
      });

      // Click on event to view details
      const eventCard = screen.getByText('Science Fair');
      fireEvent.click(eventCard);

      await waitFor(() => {
        expect(screen.getByText('Main Auditorium')).toBeInTheDocument();
        expect(screen.getByText('Annual science fair showcasing student projects')).toBeInTheDocument();
      });
    });
  });

  describe('Authentication Workflow', () => {
    test('user can login and access protected areas', async () => {
      // Mock successful login
      global.fetch = jest.fn().mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: {
            user: mockUser,
            token: 'mock-token'
          }
        })
      });

      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      // Navigate to login
      const loginLink = screen.getByRole('link', { name: /login/i });
      fireEvent.click(loginLink);

      await waitFor(() => {
        expect(screen.getByRole('textbox', { name: /email/i })).toBeInTheDocument();
      });

      // Fill login form
      const emailInput = screen.getByRole('textbox', { name: /email/i });
      const passwordInput = screen.getByLabelText(/password/i);
      const loginButton = screen.getByRole('button', { name: /login/i });

      await userEvent.type(emailInput, 'john@school.edu');
      await userEvent.type(passwordInput, 'password123');
      fireEvent.click(loginButton);

      // Should redirect to dashboard after successful login
      await waitFor(() => {
        expect(window.location.pathname).toBe('/admin/dashboard');
      });
    });

    test('user sees validation errors for invalid login', async () => {
      // Mock failed login
      global.fetch = jest.fn().mockResolvedValueOnce({
        ok: false,
        json: async () => ({
          success: false,
          message: 'Invalid credentials'
        })
      });

      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      // Navigate to login
      const loginLink = screen.getByRole('link', { name: /login/i });
      fireEvent.click(loginLink);

      // Fill login form with invalid data
      const emailInput = screen.getByRole('textbox', { name: /email/i });
      const passwordInput = screen.getByLabelText(/password/i);
      const loginButton = screen.getByRole('button', { name: /login/i });

      await userEvent.type(emailInput, 'invalid@email.com');
      await userEvent.type(passwordInput, 'wrongpassword');
      fireEvent.click(loginButton);

      // Should show error message
      await waitFor(() => {
        expect(screen.getByText('Invalid credentials')).toBeInTheDocument();
      });
    });
  });

  describe('Teacher Dashboard Workflow', () => {
    beforeEach(() => {
      // Mock authenticated user
      localStorage.setItem('auth_token', 'mock-token');
      localStorage.setItem('user', JSON.stringify(mockUser));
    });

    afterEach(() => {
      localStorage.clear();
    });

    test('teacher can view dashboard overview', async () => {
      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      // Navigate to dashboard
      window.history.pushState({}, '', '/admin/dashboard');

      await waitFor(() => {
        expect(mockDashboardService.getDashboardData).toHaveBeenCalled();
      });
    });

    test('teacher can manage classes', async () => {
      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      // Navigate to class management
      window.history.pushState({}, '', '/admin/classes');

      await waitFor(() => {
        expect(mockClassManagementService.getClasses).toHaveBeenCalled();
        expect(screen.getByText('Grade 9 Mathematics')).toBeInTheDocument();
      });

      // Test creating new class
      const createButton = screen.getByRole('button', { name: /create class/i });
      fireEvent.click(createButton);

      await waitFor(() => {
        expect(screen.getByRole('textbox', { name: /class name/i })).toBeInTheDocument();
      });
    });

    test('teacher can create and manage assignments', async () => {
      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      // Navigate to assignments
      window.history.pushState({}, '', '/admin/assignments');

      await waitFor(() => {
        expect(mockAssessmentService.getAssignments).toHaveBeenCalled();
        expect(screen.getByText('Algebra Homework')).toBeInTheDocument();
      });

      // Test creating new assignment
      const createButton = screen.getByRole('button', { name: /create assignment/i });
      fireEvent.click(createButton);

      await waitFor(() => {
        expect(screen.getByRole('textbox', { name: /title/i })).toBeInTheDocument();
      });

      // Fill assignment form
      const titleInput = screen.getByRole('textbox', { name: /title/i });
      const descriptionInput = screen.getByRole('textbox', { name: /description/i });

      await userEvent.type(titleInput, 'New Math Assignment');
      await userEvent.type(descriptionInput, 'Complete the geometry exercises');

      // Submit form
      const submitButton = screen.getByRole('button', { name: /save/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockAssessmentService.createAssignment).toHaveBeenCalledWith(
          expect.objectContaining({
            title: 'New Math Assignment',
            description: 'Complete the geometry exercises'
          })
        );
      });
    });
  });

  describe('Responsive Design and Accessibility', () => {
    test('navigation works on mobile viewport', async () => {
      // Set mobile viewport
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 375,
      });
      Object.defineProperty(window, 'innerHeight', {
        writable: true,
        configurable: true,
        value: 667,
      });

      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      // Mobile menu should be present
      const mobileMenuButton = screen.getByRole('button', { name: /menu/i });
      expect(mobileMenuButton).toBeInTheDocument();

      // Open mobile menu
      fireEvent.click(mobileMenuButton);

      await waitFor(() => {
        expect(screen.getByRole('navigation')).toBeInTheDocument();
      });
    });

    test('components are keyboard accessible', async () => {
      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      // Test keyboard navigation
      const firstLink = screen.getAllByRole('link')[0];
      firstLink.focus();
      expect(document.activeElement).toBe(firstLink);

      // Tab to next element
      fireEvent.keyDown(firstLink, { key: 'Tab' });
      
      // Should move focus to next focusable element
      const focusedElement = document.activeElement;
      expect(focusedElement).not.toBe(firstLink);
    });

    test('components have proper ARIA labels', async () => {
      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      // Check for proper ARIA labels
      const navigation = screen.getByRole('navigation');
      expect(navigation).toBeInTheDocument();

      const main = screen.getByRole('main');
      expect(main).toBeInTheDocument();

      // Check for proper heading hierarchy
      const headings = screen.getAllByRole('heading');
      expect(headings.length).toBeGreaterThan(0);
    });
  });

  describe('Error Handling and Loading States', () => {
    test('displays loading states during API calls', async () => {
      // Mock slow API response
      mockHomeService.getAnnouncements.mockImplementation(
        () => new Promise(resolve => setTimeout(resolve, 1000))
      );

      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      // Should show loading state
      expect(screen.getByText(/loading/i)).toBeInTheDocument();
    });

    test('handles API errors gracefully', async () => {
      // Mock API error
      mockHomeService.getAnnouncements.mockRejectedValue(
        new Error('Network error')
      );

      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText(/error/i)).toBeInTheDocument();
      });
    });

    test('shows retry option on error', async () => {
      // Mock API error
      mockHomeService.getAnnouncements.mockRejectedValue(
        new Error('Network error')
      );

      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      await waitFor(() => {
        const retryButton = screen.getByRole('button', { name: /retry/i });
        expect(retryButton).toBeInTheDocument();
      });

      // Test retry functionality
      mockHomeService.getAnnouncements.mockResolvedValue({
        data: { data: mockAnnouncements }
      });

      const retryButton = screen.getByRole('button', { name: /retry/i });
      fireEvent.click(retryButton);

      await waitFor(() => {
        expect(screen.getByText('Welcome Back to School')).toBeInTheDocument();
      });
    });
  });

  describe('Form Validation and Submission', () => {
    test('validates required fields in forms', async () => {
      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      // Navigate to login
      const loginLink = screen.getByRole('link', { name: /login/i });
      fireEvent.click(loginLink);

      // Try to submit empty form
      const loginButton = screen.getByRole('button', { name: /login/i });
      fireEvent.click(loginButton);

      await waitFor(() => {
        expect(screen.getByText(/email is required/i)).toBeInTheDocument();
        expect(screen.getByText(/password is required/i)).toBeInTheDocument();
      });
    });

    test('validates email format', async () => {
      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      // Navigate to login
      const loginLink = screen.getByRole('link', { name: /login/i });
      fireEvent.click(loginLink);

      // Enter invalid email
      const emailInput = screen.getByRole('textbox', { name: /email/i });
      await userEvent.type(emailInput, 'invalid-email');

      const loginButton = screen.getByRole('button', { name: /login/i });
      fireEvent.click(loginButton);

      await waitFor(() => {
        expect(screen.getByText(/invalid email format/i)).toBeInTheDocument();
      });
    });
  });
});
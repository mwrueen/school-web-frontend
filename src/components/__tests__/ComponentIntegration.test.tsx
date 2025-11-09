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

// Import components to test
import Header from '../Layout/Header';
import Footer from '../Layout/Footer';
import AnnouncementCard from '../home/AnnouncementCard';
import EventCard from '../home/EventCard';
import QuickAccessLinks from '../home/QuickAccessLinks';
import StatsCard from '../dashboard/StatsCard';
import PendingTasks from '../dashboard/PendingTasks';
import ValidatedInput from '../common/ValidatedInput';

// Mock services
jest.mock('../../services/homeService');
jest.mock('../../services/dashboardService');

const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div>
    <AuthProvider>
      {children}
    </AuthProvider>
  </div>
);

describe('Component Integration Tests', () => {
  describe('Layout Components', () => {
    test('Header renders navigation correctly', () => {
      render(
        <TestWrapper>
          <Header />
        </TestWrapper>
      );

      expect(screen.getByRole('navigation')).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /home/i })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /about/i })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /academics/i })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /admissions/i })).toBeInTheDocument();
    });

    test('Header shows login/logout based on auth state', async () => {
      const { rerender } = render(
        <TestWrapper>
          <Header />
        </TestWrapper>
      );

      // Should show login when not authenticated
      expect(screen.getByRole('link', { name: /login/i })).toBeInTheDocument();

      // Mock authenticated state
      localStorage.setItem('auth_token', 'mock-token');
      localStorage.setItem('user', JSON.stringify({ name: 'John Doe', role: 'teacher' }));

      rerender(
        <TestWrapper>
          <Header />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText('John Doe')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /logout/i })).toBeInTheDocument();
      });

      localStorage.clear();
    });

    test('Footer renders contact information and links', () => {
      render(
        <TestWrapper>
          <Footer />
        </TestWrapper>
      );

      expect(screen.getByText(/contact/i)).toBeInTheDocument();
      expect(screen.getByText(/privacy policy/i)).toBeInTheDocument();
      expect(screen.getByText(/terms of service/i)).toBeInTheDocument();
    });

    test('Mobile menu works correctly', async () => {
      // Mock mobile viewport
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 375,
      });

      render(
        <TestWrapper>
          <Header />
        </TestWrapper>
      );

      const mobileMenuButton = screen.getByRole('button', { name: /menu/i });
      expect(mobileMenuButton).toBeInTheDocument();

      // Open mobile menu
      fireEvent.click(mobileMenuButton);

      await waitFor(() => {
        expect(screen.getByRole('navigation')).toHaveClass('mobile-menu-open');
      });

      // Close mobile menu
      fireEvent.click(mobileMenuButton);

      await waitFor(() => {
        expect(screen.getByRole('navigation')).not.toHaveClass('mobile-menu-open');
      });
    });
  });

  describe('Home Page Components', () => {
    const mockAnnouncement = {
      id: 1,
      title: 'Important Notice',
      content: 'This is an important school announcement.',
      type: 'notice' as const,
      published_at: '2024-01-15T10:00:00Z',
    };

    const mockEvent = {
      id: 1,
      title: 'Science Fair',
      description: 'Annual science fair showcasing student projects',
      event_date: '2024-02-15',
      location: 'Main Auditorium',
      type: 'academic' as const,
    };

    const mockQuickLinks = [
      { id: 1, title: 'Parent Portal', url: '/parent-portal', icon: 'user' },
      { id: 2, title: 'Teacher Portal', url: '/teacher-portal', icon: 'teacher' },
    ];

    test('AnnouncementCard displays content correctly', () => {
      render(
        <TestWrapper>
          <AnnouncementCard announcement={mockAnnouncement} />
        </TestWrapper>
      );

      expect(screen.getByText('Important Notice')).toBeInTheDocument();
      expect(screen.getByText('This is an important school announcement.')).toBeInTheDocument();
      expect(screen.getByText('notice')).toBeInTheDocument();
    });

    test('AnnouncementCard handles click events', async () => {
      const onClickMock = jest.fn();
      
      render(
        <TestWrapper>
          <AnnouncementCard announcement={mockAnnouncement} onClick={onClickMock} />
        </TestWrapper>
      );

      const card = screen.getByRole('article');
      fireEvent.click(card);

      expect(onClickMock).toHaveBeenCalledWith(mockAnnouncement);
    });

    test('EventCard displays event information correctly', () => {
      render(
        <TestWrapper>
          <EventCard event={mockEvent} />
        </TestWrapper>
      );

      expect(screen.getByText('Science Fair')).toBeInTheDocument();
      expect(screen.getByText('Annual science fair showcasing student projects')).toBeInTheDocument();
      expect(screen.getByText('Main Auditorium')).toBeInTheDocument();
      expect(screen.getByText('Feb 15, 2024')).toBeInTheDocument();
    });

    test('EventCard shows different styles for event types', () => {
      const { rerender } = render(
        <TestWrapper>
          <EventCard event={mockEvent} />
        </TestWrapper>
      );

      expect(screen.getByText('academic')).toHaveClass('academic-event');

      const sportsEvent = { ...mockEvent, type: 'sports' as const };
      rerender(
        <TestWrapper>
          <EventCard event={sportsEvent} />
        </TestWrapper>
      );

      expect(screen.getByText('sports')).toHaveClass('sports-event');
    });

    test('QuickAccessLinks renders links correctly', () => {
      render(
        <TestWrapper>
          <QuickAccessLinks links={mockQuickLinks} />
        </TestWrapper>
      );

      expect(screen.getByRole('link', { name: /parent portal/i })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /teacher portal/i })).toBeInTheDocument();
    });

    test('QuickAccessLinks handles empty state', () => {
      render(
        <TestWrapper>
          <QuickAccessLinks links={[]} />
        </TestWrapper>
      );

      expect(screen.getByText(/no quick links available/i)).toBeInTheDocument();
    });
  });

  describe('Dashboard Components', () => {
    const mockStats = {
      title: 'Total Students',
      value: 150,
      change: 5,
      changeType: 'increase' as const,
      icon: 'users',
    };

    const mockTasks = [
      {
        id: 1,
        title: 'Grade Assignment Papers',
        description: 'Grade mathematics assignment for Grade 9A',
        due_date: '2024-02-01',
        priority: 'high' as const,
        type: 'grading',
      },
      {
        id: 2,
        title: 'Prepare Lesson Plan',
        description: 'Create lesson plan for next week',
        due_date: '2024-02-03',
        priority: 'medium' as const,
        type: 'planning',
      },
    ];

    test('StatsCard displays statistics correctly', () => {
      render(
        <TestWrapper>
          <StatsCard stats={mockStats} />
        </TestWrapper>
      );

      expect(screen.getByText('Total Students')).toBeInTheDocument();
      expect(screen.getByText('150')).toBeInTheDocument();
      expect(screen.getByText('+5')).toBeInTheDocument();
    });

    test('StatsCard shows different change indicators', () => {
      const { rerender } = render(
        <TestWrapper>
          <StatsCard stats={mockStats} />
        </TestWrapper>
      );

      expect(screen.getByText('+5')).toHaveClass('text-green-600');

      const decreaseStats = { ...mockStats, change: -3, changeType: 'decrease' as const };
      rerender(
        <TestWrapper>
          <StatsCard stats={decreaseStats} />
        </TestWrapper>
      );

      expect(screen.getByText('-3')).toHaveClass('text-red-600');
    });

    test('PendingTasks displays task list correctly', () => {
      render(
        <TestWrapper>
          <PendingTasks tasks={mockTasks} />
        </TestWrapper>
      );

      expect(screen.getByText('Grade Assignment Papers')).toBeInTheDocument();
      expect(screen.getByText('Prepare Lesson Plan')).toBeInTheDocument();
      expect(screen.getByText('high')).toBeInTheDocument();
      expect(screen.getByText('medium')).toBeInTheDocument();
    });

    test('PendingTasks handles task completion', async () => {
      const onCompleteTask = jest.fn();
      
      render(
        <TestWrapper>
          <PendingTasks tasks={mockTasks} onCompleteTask={onCompleteTask} />
        </TestWrapper>
      );

      const completeButtons = screen.getAllByRole('button', { name: /complete/i });
      fireEvent.click(completeButtons[0]);

      expect(onCompleteTask).toHaveBeenCalledWith(1);
    });

    test('PendingTasks shows empty state', () => {
      render(
        <TestWrapper>
          <PendingTasks tasks={[]} />
        </TestWrapper>
      );

      expect(screen.getByText(/no pending tasks/i)).toBeInTheDocument();
    });
  });

  describe('Form Components', () => {
    test('ValidatedInput shows validation errors', async () => {
      const mockValidation = jest.fn().mockReturnValue('This field is required');
      
      render(
        <TestWrapper>
          <ValidatedInput
            label="Email"
            type="email"
            name="email"
            validation={mockValidation}
          />
        </TestWrapper>
      );

      const input = screen.getByRole('textbox', { name: /email/i });
      
      // Trigger validation
      fireEvent.blur(input);

      await waitFor(() => {
        expect(screen.getByText('This field is required')).toBeInTheDocument();
      });
    });

    test('ValidatedInput clears errors on valid input', async () => {
      let validationResult = 'This field is required';
      const mockValidation = jest.fn().mockImplementation(() => validationResult);
      
      render(
        <TestWrapper>
          <ValidatedInput
            label="Email"
            type="email"
            name="email"
            validation={mockValidation}
          />
        </TestWrapper>
      );

      const input = screen.getByRole('textbox', { name: /email/i });
      
      // Trigger validation error
      fireEvent.blur(input);

      await waitFor(() => {
        expect(screen.getByText('This field is required')).toBeInTheDocument();
      });

      // Enter valid input
      validationResult = '';
      await userEvent.type(input, 'test@example.com');
      fireEvent.blur(input);

      await waitFor(() => {
        expect(screen.queryByText('This field is required')).not.toBeInTheDocument();
      });
    });

    test('ValidatedInput handles different input types', () => {
      const { rerender } = render(
        <TestWrapper>
          <ValidatedInput
            label="Password"
            type="password"
            name="password"
          />
        </TestWrapper>
      );

      expect(screen.getByLabelText(/password/i)).toHaveAttribute('type', 'password');

      rerender(
        <TestWrapper>
          <ValidatedInput
            label="Age"
            type="number"
            name="age"
          />
        </TestWrapper>
      );

      expect(screen.getByLabelText(/age/i)).toHaveAttribute('type', 'number');
    });
  });

  describe('Accessibility Features', () => {
    test('components have proper ARIA attributes', () => {
      const mockAnnouncement = {
        id: 1,
        title: 'Test Announcement',
        content: 'Test content',
        type: 'news' as const,
        published_at: '2024-01-15T10:00:00Z',
      };

      render(
        <TestWrapper>
          <AnnouncementCard announcement={mockAnnouncement} />
        </TestWrapper>
      );

      const article = screen.getByRole('article');
      expect(article).toHaveAttribute('aria-label');
    });

    test('interactive elements are keyboard accessible', async () => {
      const mockQuickLinks = [
        { id: 1, title: 'Portal', url: '/portal', icon: 'link' },
      ];

      render(
        <TestWrapper>
          <QuickAccessLinks links={mockQuickLinks} />
        </TestWrapper>
      );

      const link = screen.getByRole('link', { name: /portal/i });
      
      // Should be focusable
      link.focus();
      expect(document.activeElement).toBe(link);

      // Should respond to Enter key
      fireEvent.keyDown(link, { key: 'Enter' });
      // Navigation would be handled by React Router in real app
    });

    test('form inputs have proper labels', () => {
      render(
        <TestWrapper>
          <ValidatedInput
            label="Full Name"
            type="text"
            name="fullName"
            required
          />
        </TestWrapper>
      );

      const input = screen.getByRole('textbox', { name: /full name/i });
      expect(input).toHaveAttribute('required');
      expect(input).toHaveAttribute('aria-required', 'true');
    });
  });

  describe('Error Boundaries and Edge Cases', () => {
    test('components handle missing props gracefully', () => {
      // Test with minimal props
      render(
        <TestWrapper>
          <AnnouncementCard announcement={{
            id: 1,
            title: '',
            content: '',
            type: 'news',
            published_at: '',
          }} />
        </TestWrapper>
      );

      // Should not crash
      expect(screen.getByRole('article')).toBeInTheDocument();
    });

    test('components handle null/undefined data', () => {
      render(
        <TestWrapper>
          <PendingTasks tasks={null as any} />
        </TestWrapper>
      );

      // Should show empty state instead of crashing
      expect(screen.getByText(/no pending tasks/i)).toBeInTheDocument();
    });

    test('date formatting handles invalid dates', () => {
      const invalidEvent = {
        id: 1,
        title: 'Test Event',
        description: 'Test description',
        event_date: 'invalid-date',
        location: 'Test Location',
        type: 'academic' as const,
      };

      render(
        <TestWrapper>
          <EventCard event={invalidEvent} />
        </TestWrapper>
      );

      // Should handle invalid date gracefully
      expect(screen.getByText('Test Event')).toBeInTheDocument();
    });
  });

  describe('Performance and Optimization', () => {
    test('components render efficiently with large datasets', () => {
      const largeTasks = Array.from({ length: 100 }, (_, i) => ({
        id: i + 1,
        title: `Task ${i + 1}`,
        description: `Description for task ${i + 1}`,
        due_date: '2024-02-01',
        priority: 'medium' as const,
        type: 'general',
      }));

      const startTime = performance.now();
      
      render(
        <TestWrapper>
          <PendingTasks tasks={largeTasks} />
        </TestWrapper>
      );

      const endTime = performance.now();
      const renderTime = endTime - startTime;

      // Should render within reasonable time (adjust threshold as needed)
      expect(renderTime).toBeLessThan(1000); // 1 second
    });

    test('components handle rapid state changes', async () => {
      let tasks = [
        {
          id: 1,
          title: 'Task 1',
          description: 'Description 1',
          due_date: '2024-02-01',
          priority: 'high' as const,
          type: 'grading',
        },
      ];

      const { rerender } = render(
        <TestWrapper>
          <PendingTasks tasks={tasks} />
        </TestWrapper>
      );

      // Rapidly change tasks
      for (let i = 0; i < 10; i++) {
        tasks = [
          {
            id: i + 2,
            title: `Task ${i + 2}`,
            description: `Description ${i + 2}`,
            due_date: '2024-02-01',
            priority: 'medium' as const,
            type: 'planning',
          },
        ];

        rerender(
          <TestWrapper>
            <PendingTasks tasks={tasks} />
          </TestWrapper>
        );
      }

      // Should handle rapid updates without issues
      expect(screen.getByText('Task 11')).toBeInTheDocument();
    });
  });
});
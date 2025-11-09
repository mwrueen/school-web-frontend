import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import AcademicCalendar from '../AcademicCalendar';
import { academicsService } from '../../../services/academicsService';
import { CalendarData } from '../../../types';

// Mock the academics service
jest.mock('../../../services/academicsService');
const mockAcademicsService = academicsService as jest.Mocked<typeof academicsService>;

const mockCalendarData: CalendarData = {
  calendar: [
    {
      year: 2024,
      month: 11,
      month_name: 'November',
      events: [
        {
          id: 1,
          title: 'Parent-Teacher Conference',
          description: 'Annual parent-teacher meeting',
          event_date: '2024-11-15T14:00:00Z',
          location: 'Main Hall',
          type: 'academic'
        },
        {
          id: 2,
          title: 'Science Fair',
          description: 'Annual science exhibition',
          event_date: '2024-11-20T10:00:00Z',
          location: 'Science Lab',
          type: 'academic'
        }
      ]
    },
    {
      year: 2024,
      month: 12,
      month_name: 'December',
      events: [
        {
          id: 3,
          title: 'Winter Sports Day',
          description: 'Annual winter sports competition',
          event_date: '2024-12-10T09:00:00Z',
          location: 'Sports Ground',
          type: 'sports'
        }
      ]
    }
  ],
  total_events: 3
};

describe('AcademicCalendar', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Mock current date to be November 10, 2024
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2024-11-10T12:00:00Z'));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('renders loading state initially', () => {
    mockAcademicsService.getCalendar.mockImplementation(() => new Promise(() => {}));
    
    render(<AcademicCalendar />);
    
    expect(screen.getByText('Loading calendar...')).toBeInTheDocument();
  });

  it('renders calendar data successfully', async () => {
    mockAcademicsService.getCalendar.mockResolvedValue(mockCalendarData);
    
    render(<AcademicCalendar />);
    
    await waitFor(() => {
      expect(screen.getByText('Academic Calendar')).toBeInTheDocument();
    });

    expect(screen.getByText('(3 events)')).toBeInTheDocument();
    expect(screen.getByText('November 2024')).toBeInTheDocument();
    expect(screen.getByText('December 2024')).toBeInTheDocument();
    expect(screen.getByText('Parent-Teacher Conference')).toBeInTheDocument();
    expect(screen.getByText('Science Fair')).toBeInTheDocument();
  });

  it('switches between list and calendar view modes', async () => {
    mockAcademicsService.getCalendar.mockResolvedValue(mockCalendarData);
    
    render(<AcademicCalendar />);
    
    await waitFor(() => {
      expect(screen.getByText('Parent-Teacher Conference')).toBeInTheDocument();
    });

    // Should start in list view
    expect(screen.getByText('List View')).toHaveClass('bg-blue-100');
    expect(screen.getByText('Month View')).not.toHaveClass('bg-blue-100');

    // Switch to month view
    fireEvent.click(screen.getByText('Month View'));
    
    expect(screen.getByText('Month View')).toHaveClass('bg-blue-100');
    expect(screen.getByText('List View')).not.toHaveClass('bg-blue-100');

    // Should show month selector
    expect(screen.getByRole('combobox')).toBeInTheDocument();
  });

  it('displays event details correctly in list view', async () => {
    mockAcademicsService.getCalendar.mockResolvedValue(mockCalendarData);
    
    render(<AcademicCalendar />);
    
    await waitFor(() => {
      expect(screen.getByText('Parent-Teacher Conference')).toBeInTheDocument();
    });

    expect(screen.getByText('Annual parent-teacher meeting')).toBeInTheDocument();
    expect(screen.getByText('Main Hall')).toBeInTheDocument();
    expect(screen.getByText('Nov 15 at 08:00 PM')).toBeInTheDocument();
    
    // Check event type badges
    const academicBadges = screen.getAllByText('academic');
    expect(academicBadges).toHaveLength(2);
    
    const sportsBadge = screen.getByText('sports');
    expect(sportsBadge).toBeInTheDocument();
  });

  it('shows upcoming and today badges correctly', async () => {
    // Mock an event for today
    const todayCalendarData = {
      ...mockCalendarData,
      calendar: [
        {
          year: 2024,
          month: 11,
          month_name: 'November',
          events: [
            {
              id: 1,
              title: 'Today Event',
              description: 'Event happening today',
              event_date: '2024-11-10T14:00:00Z', // Today
              location: 'Main Hall',
              type: 'academic'
            },
            {
              id: 2,
              title: 'Future Event',
              description: 'Event in the future',
              event_date: '2024-11-20T10:00:00Z', // Future
              location: 'Science Lab',
              type: 'academic'
            }
          ]
        }
      ],
      total_events: 2
    };

    mockAcademicsService.getCalendar.mockResolvedValue(todayCalendarData);
    
    render(<AcademicCalendar />);
    
    await waitFor(() => {
      expect(screen.getByText('Today Event')).toBeInTheDocument();
    });

    expect(screen.getByText('Today')).toBeInTheDocument();
    expect(screen.getByText('Upcoming')).toBeInTheDocument();
  });

  it('handles month selection in calendar view', async () => {
    mockAcademicsService.getCalendar.mockResolvedValue(mockCalendarData);
    
    render(<AcademicCalendar />);
    
    await waitFor(() => {
      expect(screen.getByText('Parent-Teacher Conference')).toBeInTheDocument();
    });

    // Switch to month view
    fireEvent.click(screen.getByText('Month View'));
    
    // Select December
    const monthSelect = screen.getByRole('combobox');
    fireEvent.change(monthSelect, { target: { value: '2024-12' } });
    
    expect(screen.getByText('December 2024')).toBeInTheDocument();
    expect(screen.getByText('Winter Sports Day')).toBeInTheDocument();
  });

  it('displays event type colors correctly', async () => {
    mockAcademicsService.getCalendar.mockResolvedValue(mockCalendarData);
    
    render(<AcademicCalendar />);
    
    await waitFor(() => {
      expect(screen.getByText('Parent-Teacher Conference')).toBeInTheDocument();
    });

    const academicBadges = screen.getAllByText('academic');
    academicBadges.forEach(badge => {
      expect(badge).toHaveClass('text-blue-800');
    });

    const sportsBadge = screen.getByText('sports');
    expect(sportsBadge).toHaveClass('text-green-800');
  });

  it('handles error state', async () => {
    const errorMessage = 'Failed to load calendar data';
    mockAcademicsService.getCalendar.mockRejectedValue(new Error(errorMessage));
    
    render(<AcademicCalendar />);
    
    await waitFor(() => {
      expect(screen.getByText('Error loading calendar')).toBeInTheDocument();
      expect(screen.getByText(errorMessage)).toBeInTheDocument();
    });
  });

  it('handles empty calendar data', async () => {
    mockAcademicsService.getCalendar.mockResolvedValue({
      calendar: [],
      total_events: 0
    });
    
    render(<AcademicCalendar />);
    
    await waitFor(() => {
      expect(screen.getByText('No events scheduled')).toBeInTheDocument();
      expect(screen.getByText('No academic events found for the selected period')).toBeInTheDocument();
    });
  });

  it('filters by year parameter', async () => {
    mockAcademicsService.getCalendar.mockResolvedValue(mockCalendarData);
    
    render(<AcademicCalendar year={2024} />);
    
    await waitFor(() => {
      expect(mockAcademicsService.getCalendar).toHaveBeenCalledWith(2024, undefined, undefined);
    });
  });

  it('filters by month parameter', async () => {
    mockAcademicsService.getCalendar.mockResolvedValue(mockCalendarData);
    
    render(<AcademicCalendar year={2024} month={11} />);
    
    await waitFor(() => {
      expect(mockAcademicsService.getCalendar).toHaveBeenCalledWith(2024, 11, undefined);
    });
  });

  it('filters by academic year parameter', async () => {
    mockAcademicsService.getCalendar.mockResolvedValue(mockCalendarData);
    
    render(<AcademicCalendar academicYear="2024-2025" />);
    
    await waitFor(() => {
      expect(mockAcademicsService.getCalendar).toHaveBeenCalledWith(undefined, undefined, '2024-2025');
    });
  });

  it('auto-selects first month in calendar view', async () => {
    mockAcademicsService.getCalendar.mockResolvedValue(mockCalendarData);
    
    render(<AcademicCalendar />);
    
    await waitFor(() => {
      expect(screen.getByText('Parent-Teacher Conference')).toBeInTheDocument();
    });

    // Switch to month view
    fireEvent.click(screen.getByText('Month View'));
    
    // Should auto-select November (first month)
    const monthSelect = screen.getByRole('combobox') as HTMLSelectElement;
    expect(monthSelect.value).toBe('2024-11');
  });

  it('displays event count per month', async () => {
    mockAcademicsService.getCalendar.mockResolvedValue(mockCalendarData);
    
    render(<AcademicCalendar />);
    
    await waitFor(() => {
      expect(screen.getByText('November 2024')).toBeInTheDocument();
    });

    expect(screen.getByText('(2 events)')).toBeInTheDocument(); // November has 2 events
    expect(screen.getByText('(1 events)')).toBeInTheDocument(); // December has 1 event
  });
});
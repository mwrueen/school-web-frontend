import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import ExaminationSchedules from '../ExaminationSchedules';
import { academicsService } from '../../../services/academicsService';
import { ExaminationData } from '../../../types';

// Mock the academics service
jest.mock('../../../services/academicsService');
const mockAcademicsService = academicsService as jest.Mocked<typeof academicsService>;

const mockExaminationData: ExaminationData = {
  schedules: [
    {
      id: 1,
      title: 'Mid-term Mathematics Exam',
      description: 'Grade 9 mathematics mid-term examination',
      event_date: '2024-12-15T09:00:00Z',
      location: 'Room 101',
      type: 'academic'
    },
    {
      id: 2,
      title: 'Final English Exam',
      description: 'Grade 10 English final examination',
      event_date: '2024-11-01T10:00:00Z', // Past date
      location: 'Room 102',
      type: 'academic'
    }
  ],
  policies: {
    general_policies: [
      'Students must arrive 15 minutes before the examination starts',
      'Late arrivals will not be permitted after 30 minutes',
      'Mobile phones are strictly prohibited'
    ],
    grading_system: {
      'A+': '90-100%',
      'A': '80-89%',
      'B': '60-79%',
      'F': 'Below 60%'
    },
    examination_types: {
      'Mid-term Examinations': 'Conducted twice per academic year',
      'Final Examinations': 'Conducted at the end of each semester'
    },
    important_dates: [
      'Examination form submission deadline',
      'Admit card distribution dates'
    ]
  }
};

describe('ExaminationSchedules', () => {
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
    mockAcademicsService.getExaminations.mockImplementation(() => new Promise(() => {}));
    
    render(<ExaminationSchedules />);
    
    expect(screen.getByText('Loading examination data...')).toBeInTheDocument();
  });

  it('renders examination schedules successfully', async () => {
    mockAcademicsService.getExaminations.mockResolvedValue(mockExaminationData);
    
    render(<ExaminationSchedules />);
    
    await waitFor(() => {
      expect(screen.getByText('Examination Schedules')).toBeInTheDocument();
    });

    expect(screen.getByText('Mid-term Mathematics Exam')).toBeInTheDocument();
    expect(screen.getByText('Final English Exam')).toBeInTheDocument();
    expect(screen.getByText('Grade 9 mathematics mid-term examination')).toBeInTheDocument();
  });

  it('switches between schedules and policies tabs', async () => {
    mockAcademicsService.getExaminations.mockResolvedValue(mockExaminationData);
    
    render(<ExaminationSchedules />);
    
    await waitFor(() => {
      expect(screen.getByText('Mid-term Mathematics Exam')).toBeInTheDocument();
    });

    // Switch to policies tab
    fireEvent.click(screen.getByText('Policies & Guidelines'));
    
    expect(screen.getByText('General Policies')).toBeInTheDocument();
    expect(screen.getByText('Students must arrive 15 minutes before the examination starts')).toBeInTheDocument();
    expect(screen.getByText('Grading System')).toBeInTheDocument();
    expect(screen.getByText('A+')).toBeInTheDocument();
    expect(screen.getByText('90-100%')).toBeInTheDocument();

    // Switch back to schedules tab
    fireEvent.click(screen.getByText('Examination Schedules'));
    
    expect(screen.getByText('Mid-term Mathematics Exam')).toBeInTheDocument();
  });

  it('displays upcoming exam badge correctly', async () => {
    mockAcademicsService.getExaminations.mockResolvedValue(mockExaminationData);
    
    render(<ExaminationSchedules />);
    
    await waitFor(() => {
      expect(screen.getByText('Mid-term Mathematics Exam')).toBeInTheDocument();
    });

    // Mid-term exam is in the future, should have "Upcoming" badge
    const upcomingBadges = screen.getAllByText('Upcoming');
    expect(upcomingBadges).toHaveLength(1);
    
    // Final exam is in the past, should not have "Upcoming" badge
    const finalExamCard = screen.getByText('Final English Exam').closest('.border');
    expect(finalExamCard).not.toHaveClass('border-blue-200');
  });

  it('formats dates and times correctly', async () => {
    mockAcademicsService.getExaminations.mockResolvedValue(mockExaminationData);
    
    render(<ExaminationSchedules />);
    
    await waitFor(() => {
      expect(screen.getByText('Sunday, December 15, 2024')).toBeInTheDocument();
      expect(screen.getByText('03:00 PM')).toBeInTheDocument();
    });
  });

  it('displays location information', async () => {
    mockAcademicsService.getExaminations.mockResolvedValue(mockExaminationData);
    
    render(<ExaminationSchedules />);
    
    await waitFor(() => {
      expect(screen.getByText('Room 101')).toBeInTheDocument();
      expect(screen.getByText('Room 102')).toBeInTheDocument();
    });
  });

  it('handles error state', async () => {
    const errorMessage = 'Failed to load examination data';
    mockAcademicsService.getExaminations.mockRejectedValue(new Error(errorMessage));
    
    render(<ExaminationSchedules />);
    
    await waitFor(() => {
      expect(screen.getByText('Error loading examination data')).toBeInTheDocument();
      expect(screen.getByText(errorMessage)).toBeInTheDocument();
    });
  });

  it('handles empty examination schedules', async () => {
    mockAcademicsService.getExaminations.mockResolvedValue({
      ...mockExaminationData,
      schedules: []
    });
    
    render(<ExaminationSchedules />);
    
    await waitFor(() => {
      expect(screen.getByText('No examinations scheduled')).toBeInTheDocument();
      expect(screen.getByText('No examination schedules available')).toBeInTheDocument();
    });
  });

  it('filters by academic year', async () => {
    mockAcademicsService.getExaminations.mockResolvedValue(mockExaminationData);
    
    render(<ExaminationSchedules academicYear="2024-2025" />);
    
    await waitFor(() => {
      expect(mockAcademicsService.getExaminations).toHaveBeenCalledWith('2024-2025', false);
    });
  });

  it('shows only upcoming exams when showUpcoming is true', async () => {
    mockAcademicsService.getExaminations.mockResolvedValue(mockExaminationData);
    
    render(<ExaminationSchedules showUpcoming={true} />);
    
    await waitFor(() => {
      expect(mockAcademicsService.getExaminations).toHaveBeenCalledWith(undefined, true);
    });
  });

  it('displays examination policies correctly', async () => {
    mockAcademicsService.getExaminations.mockResolvedValue(mockExaminationData);
    
    render(<ExaminationSchedules />);
    
    await waitFor(() => {
      expect(screen.getByText('Mid-term Mathematics Exam')).toBeInTheDocument();
    });

    // Switch to policies tab
    fireEvent.click(screen.getByText('Policies & Guidelines'));
    
    // Check general policies
    expect(screen.getByText('Mobile phones are strictly prohibited')).toBeInTheDocument();
    
    // Check grading system
    expect(screen.getByText('A+')).toBeInTheDocument();
    expect(screen.getByText('90-100%')).toBeInTheDocument();
    
    // Check examination types
    expect(screen.getByText('Mid-term Examinations')).toBeInTheDocument();
    expect(screen.getByText('Conducted twice per academic year')).toBeInTheDocument();
    
    // Check important dates
    expect(screen.getByText('Examination form submission deadline')).toBeInTheDocument();
  });

  it('handles empty upcoming exams message', async () => {
    mockAcademicsService.getExaminations.mockResolvedValue({
      ...mockExaminationData,
      schedules: []
    });
    
    render(<ExaminationSchedules showUpcoming={true} />);
    
    await waitFor(() => {
      expect(screen.getByText('No upcoming examinations found')).toBeInTheDocument();
    });
  });
});
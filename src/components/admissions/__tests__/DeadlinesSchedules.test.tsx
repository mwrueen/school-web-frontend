import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import DeadlinesSchedules from '../DeadlinesSchedules';
import { AdmissionDeadline, AdmissionSchedule } from '../../../types';

const mockDeadlines: AdmissionDeadline[] = [
  {
    id: 1,
    title: 'Application Deadline',
    description: 'Last date to submit applications',
    deadline_date: '2024-03-31',
    is_important: true,
    grade_levels: ['Grade 1', 'Grade 2']
  },
  {
    id: 2,
    title: 'Document Submission',
    description: 'Submit all required documents',
    deadline_date: '2024-04-15',
    is_important: false,
    grade_levels: ['Grade 1']
  }
];

const mockSchedules: AdmissionSchedule[] = [
  {
    id: 1,
    event_title: 'Entrance Exam',
    description: 'Written examination for admission',
    event_date: '2024-04-20',
    start_time: '09:00:00',
    end_time: '12:00:00',
    location: 'Main Hall',
    grade_levels: ['Grade 1', 'Grade 2'],
    is_mandatory: true
  },
  {
    id: 2,
    event_title: 'Parent Interview',
    description: 'Interview with parents and students',
    event_date: '2024-04-25',
    start_time: '14:00:00',
    end_time: '16:00:00',
    location: 'Conference Room',
    grade_levels: ['Grade 2'],
    is_mandatory: false
  }
];

const mockAvailableGrades = ['Grade 1', 'Grade 2', 'Grade 3'];

describe('DeadlinesSchedules', () => {
  it('renders loading state correctly', () => {
    render(
      <DeadlinesSchedules 
        deadlines={[]} 
        schedules={[]} 
        availableGrades={[]}
        isLoading={true} 
      />
    );
    
    expect(screen.getByText('Important Dates & Schedules')).toBeInTheDocument();
    expect(screen.getByRole('generic', { name: /loading/i })).toBeInTheDocument();
  });

  it('renders grade filter dropdown', () => {
    render(
      <DeadlinesSchedules 
        deadlines={mockDeadlines} 
        schedules={mockSchedules} 
        availableGrades={mockAvailableGrades}
        isLoading={false} 
      />
    );
    
    expect(screen.getByLabelText('Filter by Grade Level:')).toBeInTheDocument();
    expect(screen.getByDisplayValue('All Grades')).toBeInTheDocument();
  });

  it('renders tab navigation with correct counts', () => {
    render(
      <DeadlinesSchedules 
        deadlines={mockDeadlines} 
        schedules={mockSchedules} 
        availableGrades={mockAvailableGrades}
        isLoading={false} 
      />
    );
    
    expect(screen.getByText('Deadlines (2)')).toBeInTheDocument();
    expect(screen.getByText('Schedules (2)')).toBeInTheDocument();
  });

  it('displays deadlines by default', () => {
    render(
      <DeadlinesSchedules 
        deadlines={mockDeadlines} 
        schedules={mockSchedules} 
        availableGrades={mockAvailableGrades}
        isLoading={false} 
      />
    );
    
    expect(screen.getByText('Application Deadline')).toBeInTheDocument();
    expect(screen.getByText('Document Submission')).toBeInTheDocument();
  });

  it('switches to schedules tab when clicked', () => {
    render(
      <DeadlinesSchedules 
        deadlines={mockDeadlines} 
        schedules={mockSchedules} 
        availableGrades={mockAvailableGrades}
        isLoading={false} 
      />
    );
    
    const schedulesTab = screen.getByText('Schedules (2)');
    fireEvent.click(schedulesTab);
    
    expect(screen.getByText('Entrance Exam')).toBeInTheDocument();
    expect(screen.getByText('Parent Interview')).toBeInTheDocument();
  });

  it('filters deadlines by grade level', () => {
    render(
      <DeadlinesSchedules 
        deadlines={mockDeadlines} 
        schedules={mockSchedules} 
        availableGrades={mockAvailableGrades}
        isLoading={false} 
      />
    );
    
    const gradeFilter = screen.getByLabelText('Filter by Grade Level:');
    fireEvent.change(gradeFilter, { target: { value: 'Grade 1' } });
    
    // Should show both deadlines (both include Grade 1)
    expect(screen.getByText('Application Deadline')).toBeInTheDocument();
    expect(screen.getByText('Document Submission')).toBeInTheDocument();
    
    // Change to Grade 2
    fireEvent.change(gradeFilter, { target: { value: 'Grade 2' } });
    
    // Should show only Application Deadline (only one that includes Grade 2)
    expect(screen.getByText('Application Deadline')).toBeInTheDocument();
    expect(screen.queryByText('Document Submission')).not.toBeInTheDocument();
  });

  it('displays important deadline badges', () => {
    render(
      <DeadlinesSchedules 
        deadlines={mockDeadlines} 
        schedules={mockSchedules} 
        availableGrades={mockAvailableGrades}
        isLoading={false} 
      />
    );
    
    expect(screen.getByText('Important')).toBeInTheDocument();
  });

  it('displays mandatory schedule badges', () => {
    render(
      <DeadlinesSchedules 
        deadlines={mockDeadlines} 
        schedules={mockSchedules} 
        availableGrades={mockAvailableGrades}
        isLoading={false} 
      />
    );
    
    const schedulesTab = screen.getByText('Schedules (2)');
    fireEvent.click(schedulesTab);
    
    expect(screen.getByText('Mandatory')).toBeInTheDocument();
  });

  it('formats dates correctly', () => {
    render(
      <DeadlinesSchedules 
        deadlines={mockDeadlines} 
        schedules={mockSchedules} 
        availableGrades={mockAvailableGrades}
        isLoading={false} 
      />
    );
    
    expect(screen.getByText('March 31, 2024')).toBeInTheDocument();
    expect(screen.getByText('April 15, 2024')).toBeInTheDocument();
  });

  it('formats times correctly in schedules', () => {
    render(
      <DeadlinesSchedules 
        deadlines={mockDeadlines} 
        schedules={mockSchedules} 
        availableGrades={mockAvailableGrades}
        isLoading={false} 
      />
    );
    
    const schedulesTab = screen.getByText('Schedules (2)');
    fireEvent.click(schedulesTab);
    
    expect(screen.getByText('9:00 AM - 12:00 PM')).toBeInTheDocument();
    expect(screen.getByText('2:00 PM - 4:00 PM')).toBeInTheDocument();
  });

  it('displays schedule locations', () => {
    render(
      <DeadlinesSchedules 
        deadlines={mockDeadlines} 
        schedules={mockSchedules} 
        availableGrades={mockAvailableGrades}
        isLoading={false} 
      />
    );
    
    const schedulesTab = screen.getByText('Schedules (2)');
    fireEvent.click(schedulesTab);
    
    expect(screen.getByText('Main Hall')).toBeInTheDocument();
    expect(screen.getByText('Conference Room')).toBeInTheDocument();
  });

  it('shows no results message when filtered results are empty', () => {
    render(
      <DeadlinesSchedules 
        deadlines={mockDeadlines} 
        schedules={mockSchedules} 
        availableGrades={mockAvailableGrades}
        isLoading={false} 
      />
    );
    
    const gradeFilter = screen.getByLabelText('Filter by Grade Level:');
    fireEvent.change(gradeFilter, { target: { value: 'Grade 3' } });
    
    expect(screen.getByText('No deadlines found for the selected grade level.')).toBeInTheDocument();
  });

  it('updates tab counts when filtering', () => {
    render(
      <DeadlinesSchedules 
        deadlines={mockDeadlines} 
        schedules={mockSchedules} 
        availableGrades={mockAvailableGrades}
        isLoading={false} 
      />
    );
    
    const gradeFilter = screen.getByLabelText('Filter by Grade Level:');
    fireEvent.change(gradeFilter, { target: { value: 'Grade 2' } });
    
    // Should update counts based on filtered results
    expect(screen.getByText('Deadlines (1)')).toBeInTheDocument();
    expect(screen.getByText('Schedules (1)')).toBeInTheDocument();
  });

  it('displays grade levels for each item', () => {
    render(
      <DeadlinesSchedules 
        deadlines={mockDeadlines} 
        schedules={mockSchedules} 
        availableGrades={mockAvailableGrades}
        isLoading={false} 
      />
    );
    
    expect(screen.getByText('Grades: Grade 1, Grade 2')).toBeInTheDocument();
    expect(screen.getByText('Grades: Grade 1')).toBeInTheDocument();
  });
});
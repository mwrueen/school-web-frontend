import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import ScheduleOverview from '../ScheduleOverview';
import { ScheduleItem } from '../../../types';

describe('ScheduleOverview', () => {
  const mockSchedule: ScheduleItem[] = [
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
      status: 'ongoing'
    },
    {
      id: 3,
      subject: 'English',
      class_name: 'Grade 8A',
      start_time: '14:00',
      end_time: '15:00',
      status: 'completed'
    }
  ];

  it('renders schedule title and current date', () => {
    render(<ScheduleOverview schedule={mockSchedule} />);
    
    expect(screen.getByText("Today's Schedule")).toBeInTheDocument();
    expect(screen.getByText(new Date().toLocaleDateString())).toBeInTheDocument();
  });

  it('renders all schedule items', () => {
    render(<ScheduleOverview schedule={mockSchedule} />);
    
    expect(screen.getByText('Mathematics')).toBeInTheDocument();
    expect(screen.getByText('Science')).toBeInTheDocument();
    expect(screen.getByText('English')).toBeInTheDocument();
    
    expect(screen.getByText('Grade 10A')).toBeInTheDocument();
    expect(screen.getByText('Grade 9B')).toBeInTheDocument();
    expect(screen.getByText('Grade 8A')).toBeInTheDocument();
  });

  it('displays time ranges correctly', () => {
    render(<ScheduleOverview schedule={mockSchedule} />);
    
    expect(screen.getByText('09:00 - 10:00')).toBeInTheDocument();
    expect(screen.getByText('10:30 - 11:30')).toBeInTheDocument();
    expect(screen.getByText('14:00 - 15:00')).toBeInTheDocument();
  });

  it('displays room information when available', () => {
    render(<ScheduleOverview schedule={mockSchedule} />);
    
    expect(screen.getByText('Room 101')).toBeInTheDocument();
    expect(screen.getByText('Lab 1')).toBeInTheDocument();
  });

  it('displays status correctly', () => {
    render(<ScheduleOverview schedule={mockSchedule} />);
    
    expect(screen.getByText('upcoming')).toBeInTheDocument();
    expect(screen.getByText('ongoing')).toBeInTheDocument();
    expect(screen.getByText('completed')).toBeInTheDocument();
  });

  it('shows empty state when no schedule items', () => {
    render(<ScheduleOverview schedule={[]} />);
    
    expect(screen.getByText('No classes scheduled for today')).toBeInTheDocument();
    expect(screen.getByText('📅')).toBeInTheDocument();
  });

  it('renders view full schedule button', () => {
    render(<ScheduleOverview schedule={mockSchedule} />);
    
    expect(screen.getByText('View Full Schedule →')).toBeInTheDocument();
  });

  it('applies correct status colors and icons', () => {
    render(<ScheduleOverview schedule={mockSchedule} />);
    
    // Check for status icons
    expect(screen.getByText('⏰')).toBeInTheDocument(); // upcoming
    expect(screen.getByText('▶️')).toBeInTheDocument(); // ongoing
    expect(screen.getByText('✅')).toBeInTheDocument(); // completed
  });
});
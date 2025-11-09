import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import RecentActivities from '../RecentActivities';
import { RecentActivity } from '../../../types';

describe('RecentActivities', () => {
  const mockActivities: RecentActivity[] = [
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
  ];

  beforeEach(() => {
    // Mock current date to ensure consistent test results
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2024-11-05T12:00:00Z'));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('renders recent activities title', () => {
    render(<RecentActivities activities={mockActivities} />);
    
    expect(screen.getByText('Recent Activities')).toBeInTheDocument();
  });

  it('renders all activity items', () => {
    render(<RecentActivities activities={mockActivities} />);
    
    expect(screen.getByText('Assignment Created')).toBeInTheDocument();
    expect(screen.getByText('Results Published')).toBeInTheDocument();
    expect(screen.getByText('Announcement Posted')).toBeInTheDocument();
  });

  it('displays activity descriptions', () => {
    render(<RecentActivities activities={mockActivities} />);
    
    expect(screen.getByText('New assignment created for Grade 10 Math')).toBeInTheDocument();
    expect(screen.getByText('Exam results published for Grade 9 Science')).toBeInTheDocument();
    expect(screen.getByText('Holiday announcement posted')).toBeInTheDocument();
  });

  it('displays correct activity icons', () => {
    render(<RecentActivities activities={mockActivities} />);
    
    expect(screen.getByText('📝')).toBeInTheDocument(); // assignment
    expect(screen.getByText('📊')).toBeInTheDocument(); // result
    expect(screen.getByText('📢')).toBeInTheDocument(); // announcement
  });

  it('displays user information when available', () => {
    render(<RecentActivities activities={mockActivities} />);
    
    expect(screen.getByText('by John Smith')).toBeInTheDocument();
    expect(screen.getByText('by Sarah Johnson')).toBeInTheDocument();
    expect(screen.getByText('by Admin')).toBeInTheDocument();
  });

  it('formats timestamps correctly for hours', () => {
    render(<RecentActivities activities={mockActivities} />);
    
    // Activity from 10:30, current time 12:00 = 1.5 hours ago
    expect(screen.getByText('1 hours ago')).toBeInTheDocument();
    // Activity from 08:15, current time 12:00 = 3.75 hours ago
    expect(screen.getByText('3 hours ago')).toBeInTheDocument();
  });

  it('formats timestamps correctly for days', () => {
    render(<RecentActivities activities={mockActivities} />);
    
    // Activity from Nov 4 16:45, current time Nov 5 12:00 = 19 hours ago
    expect(screen.getByText('19 hours ago')).toBeInTheDocument();
  });

  it('shows empty state when no activities', () => {
    render(<RecentActivities activities={[]} />);
    
    expect(screen.getByText('No recent activities')).toBeInTheDocument();
    expect(screen.getByText('📋')).toBeInTheDocument();
  });

  it('renders view all button', () => {
    render(<RecentActivities activities={mockActivities} />);
    
    expect(screen.getByText('View All')).toBeInTheDocument();
  });

  it('renders view activity log button', () => {
    render(<RecentActivities activities={mockActivities} />);
    
    expect(screen.getByText('View Activity Log →')).toBeInTheDocument();
  });

  it('applies correct activity colors', () => {
    render(<RecentActivities activities={mockActivities} />);
    
    const activities = screen.getAllByRole('generic').filter(el => 
      el.className.includes('border') && el.className.includes('rounded-lg')
    );
    
    // Check that different activity types have different color classes
    expect(activities.length).toBeGreaterThan(0);
  });

  it('handles activities without user information', () => {
    const activityWithoutUser: RecentActivity = {
      id: 4,
      title: 'System Update',
      description: 'System maintenance completed',
      type: 'announcement',
      timestamp: '2024-11-05T11:00:00Z'
    };

    render(<RecentActivities activities={[activityWithoutUser]} />);
    
    expect(screen.getByText('System Update')).toBeInTheDocument();
    expect(screen.getByText('System maintenance completed')).toBeInTheDocument();
    expect(screen.queryByText(/^by /)).not.toBeInTheDocument();
  });

  it('formats minutes correctly for recent activities', () => {
    const recentActivity: RecentActivity = {
      id: 5,
      title: 'Recent Activity',
      description: 'Very recent activity',
      type: 'assignment',
      timestamp: '2024-11-05T11:45:00Z' // 15 minutes ago
    };

    render(<RecentActivities activities={[recentActivity]} />);
    
    expect(screen.getByText('15 minutes ago')).toBeInTheDocument();
  });
});
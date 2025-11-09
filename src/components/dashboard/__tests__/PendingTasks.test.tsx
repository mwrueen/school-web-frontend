import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import PendingTasks from '../PendingTasks';
import { PendingTask } from '../../../types';

describe('PendingTasks', () => {
  const mockTasks: PendingTask[] = [
    {
      id: 1,
      title: 'Grade Math Assignments',
      description: 'Grade 25 math assignments for Grade 10A',
      type: 'grading',
      due_date: '2024-11-06',
      priority: 'high',
      status: 'pending'
    },
    {
      id: 2,
      title: 'Parent-Teacher Meeting',
      description: 'Prepare for upcoming parent-teacher conference',
      type: 'meeting',
      due_date: '2024-11-08',
      priority: 'medium',
      status: 'pending'
    },
    {
      id: 3,
      title: 'Create Science Quiz',
      description: 'Create quiz for Grade 9 Science chapter 5',
      type: 'assignment',
      due_date: '2024-11-07',
      priority: 'low',
      status: 'in_progress'
    }
  ];

  beforeEach(() => {
    // Mock current date to ensure consistent test results
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2024-11-05'));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('renders pending tasks title and count', () => {
    render(<PendingTasks tasks={mockTasks} />);
    
    expect(screen.getByText('Pending Tasks')).toBeInTheDocument();
    expect(screen.getByText('3 pending')).toBeInTheDocument();
  });

  it('renders all task items', () => {
    render(<PendingTasks tasks={mockTasks} />);
    
    expect(screen.getByText('Grade Math Assignments')).toBeInTheDocument();
    expect(screen.getByText('Parent-Teacher Meeting')).toBeInTheDocument();
    expect(screen.getByText('Create Science Quiz')).toBeInTheDocument();
  });

  it('displays task descriptions', () => {
    render(<PendingTasks tasks={mockTasks} />);
    
    expect(screen.getByText('Grade 25 math assignments for Grade 10A')).toBeInTheDocument();
    expect(screen.getByText('Prepare for upcoming parent-teacher conference')).toBeInTheDocument();
    expect(screen.getByText('Create quiz for Grade 9 Science chapter 5')).toBeInTheDocument();
  });

  it('displays priority badges with correct colors', () => {
    render(<PendingTasks tasks={mockTasks} />);
    
    const highPriority = screen.getByText('HIGH');
    const mediumPriority = screen.getByText('MEDIUM');
    const lowPriority = screen.getByText('LOW');
    
    expect(highPriority).toBeInTheDocument();
    expect(mediumPriority).toBeInTheDocument();
    expect(lowPriority).toBeInTheDocument();
    
    expect(highPriority).toHaveClass('text-red-800');
    expect(mediumPriority).toHaveClass('text-yellow-800');
    expect(lowPriority).toHaveClass('text-green-800');
  });

  it('displays correct type icons', () => {
    render(<PendingTasks tasks={mockTasks} />);
    
    expect(screen.getByText('📊')).toBeInTheDocument(); // grading
    expect(screen.getByText('👥')).toBeInTheDocument(); // meeting
    expect(screen.getByText('📝')).toBeInTheDocument(); // assignment
  });

  it('formats due dates correctly', () => {
    render(<PendingTasks tasks={mockTasks} />);
    
    expect(screen.getByText('Due Tomorrow')).toBeInTheDocument(); // Nov 6
    expect(screen.getByText('Due in 3 day(s)')).toBeInTheDocument(); // Nov 8
    expect(screen.getByText('Due in 2 day(s)')).toBeInTheDocument(); // Nov 7
  });

  it('shows empty state when no tasks', () => {
    render(<PendingTasks tasks={[]} />);
    
    expect(screen.getByText('All caught up! No pending tasks.')).toBeInTheDocument();
    expect(screen.getByText('✅')).toBeInTheDocument();
    expect(screen.getByText('0 pending')).toBeInTheDocument();
  });

  it('renders view buttons for each task', () => {
    render(<PendingTasks tasks={mockTasks} />);
    
    const viewButtons = screen.getAllByText('View');
    expect(viewButtons).toHaveLength(3);
  });

  it('renders view all tasks button', () => {
    render(<PendingTasks tasks={mockTasks} />);
    
    expect(screen.getByText('View All Tasks →')).toBeInTheDocument();
  });

  it('handles due today correctly', () => {
    const todayTask: PendingTask = {
      id: 4,
      title: 'Today Task',
      description: 'Task due today',
      type: 'assignment',
      due_date: '2024-11-05',
      priority: 'high',
      status: 'pending'
    };

    render(<PendingTasks tasks={[todayTask]} />);
    
    expect(screen.getByText('Due Today')).toBeInTheDocument();
  });

  it('handles overdue tasks correctly', () => {
    const overdueTask: PendingTask = {
      id: 5,
      title: 'Overdue Task',
      description: 'Task that is overdue',
      type: 'assignment',
      due_date: '2024-11-03',
      priority: 'high',
      status: 'pending'
    };

    render(<PendingTasks tasks={[overdueTask]} />);
    
    expect(screen.getByText('Overdue by 2 day(s)')).toBeInTheDocument();
  });
});
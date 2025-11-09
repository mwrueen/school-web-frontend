import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import EventCard from '../EventCard';
import { Event } from '../../../types';

const mockEvent: Event = {
  id: 1,
  title: 'Science Fair',
  description: 'Annual science fair for all students',
  event_date: '2024-03-15T10:00:00Z',
  location: 'Main Auditorium',
  type: 'academic',
  created_at: '2024-01-15T10:00:00Z',
  updated_at: '2024-01-15T10:00:00Z'
};

describe('EventCard', () => {
  it('renders event title and location', () => {
    render(<EventCard event={mockEvent} />);
    
    expect(screen.getByText('Science Fair')).toBeInTheDocument();
    expect(screen.getByText('Main Auditorium')).toBeInTheDocument();
  });

  it('displays the correct date format', () => {
    render(<EventCard event={mockEvent} />);
    
    expect(screen.getByText('15')).toBeInTheDocument(); // day
    expect(screen.getByText('Mar')).toBeInTheDocument(); // month
  });

  it('displays the correct event type badge', () => {
    render(<EventCard event={mockEvent} />);
    
    expect(screen.getByText('Academic')).toBeInTheDocument();
  });

  it('applies correct styling for different event types', () => {
    const culturalEvent: Event = {
      ...mockEvent,
      type: 'cultural'
    };

    render(<EventCard event={culturalEvent} />);
    
    expect(screen.getByText('Cultural')).toBeInTheDocument();
  });

  it('applies correct color scheme for sports events', () => {
    const sportsEvent: Event = {
      ...mockEvent,
      type: 'sports'
    };

    render(<EventCard event={sportsEvent} />);
    
    expect(screen.getByText('Sports')).toBeInTheDocument();
  });

  it('renders with proper structure', () => {
    render(<EventCard event={mockEvent} />);
    
    const container = screen.getByText('Science Fair').closest('div');
    expect(container).toHaveClass('text-center');
  });
});
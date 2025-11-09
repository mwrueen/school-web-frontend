import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import AnnouncementCard from '../AnnouncementCard';
import { Announcement } from '../../../types';

const mockAnnouncement: Announcement = {
  id: 1,
  title: 'Test Announcement',
  content: 'This is a test announcement content that should be displayed properly.',
  type: 'news',
  is_public: true,
  published_at: '2024-01-15T10:00:00Z',
  created_at: '2024-01-15T10:00:00Z',
  updated_at: '2024-01-15T10:00:00Z'
};

describe('AnnouncementCard', () => {
  it('renders announcement title and content', () => {
    render(<AnnouncementCard announcement={mockAnnouncement} />);
    
    expect(screen.getByText('Test Announcement')).toBeInTheDocument();
    expect(screen.getByText('This is a test announcement content that should be displayed properly.')).toBeInTheDocument();
  });

  it('displays the correct type badge', () => {
    render(<AnnouncementCard announcement={mockAnnouncement} />);
    
    expect(screen.getByText('News')).toBeInTheDocument();
  });

  it('formats and displays the published date', () => {
    render(<AnnouncementCard announcement={mockAnnouncement} />);
    
    expect(screen.getByText('January 15, 2024')).toBeInTheDocument();
  });

  it('truncates long content', () => {
    const longContentAnnouncement: Announcement = {
      ...mockAnnouncement,
      content: 'This is a very long announcement content that should be truncated when it exceeds 150 characters. This content is intentionally made long to test the truncation functionality.'
    };

    render(<AnnouncementCard announcement={longContentAnnouncement} />);
    
    const contentElement = screen.getByText(/This is a very long announcement content/);
    expect(contentElement.textContent).toContain('...');
  });

  it('applies correct styling for different announcement types', () => {
    const noticeAnnouncement: Announcement = {
      ...mockAnnouncement,
      type: 'notice'
    };

    render(<AnnouncementCard announcement={noticeAnnouncement} />);
    
    expect(screen.getByText('Notice')).toBeInTheDocument();
  });

  it('applies hover effects', () => {
    render(<AnnouncementCard announcement={mockAnnouncement} />);
    
    const card = screen.getByText('Test Announcement').closest('div');
    expect(card).toHaveClass('hover:shadow-lg');
  });
});
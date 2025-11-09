import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import InstitutionalHistory from '../InstitutionalHistory';

describe('InstitutionalHistory', () => {
  const mockHistory = "Founded in 1950, our school has been serving the community for over 70 years. We have grown from a small local school to a comprehensive educational institution with modern facilities and dedicated faculty.";

  it('renders the history section with correct title', () => {
    render(<InstitutionalHistory history={mockHistory} />);
    
    expect(screen.getByText('Our History')).toBeInTheDocument();
  });

  it('displays the provided history text', () => {
    render(<InstitutionalHistory history={mockHistory} />);
    
    expect(screen.getByText(mockHistory)).toBeInTheDocument();
  });

  it('renders with proper styling classes', () => {
    const { container } = render(<InstitutionalHistory history={mockHistory} />);
    
    const section = container.querySelector('section');
    expect(section).toHaveClass('mb-12');
    
    const title = screen.getByText('Our History');
    expect(title).toHaveClass('text-3xl', 'font-bold', 'text-gray-800');
  });

  it('handles empty history text', () => {
    const { container } = render(<InstitutionalHistory history="" />);
    
    expect(screen.getByText('Our History')).toBeInTheDocument();
    const paragraph = container.querySelector('p');
    expect(paragraph).toBeInTheDocument();
    expect(paragraph?.textContent).toBe('');
  });

  it('handles long history text', () => {
    const longHistory = "A".repeat(1000);
    render(<InstitutionalHistory history={longHistory} />);
    
    expect(screen.getByText(longHistory)).toBeInTheDocument();
  });
});
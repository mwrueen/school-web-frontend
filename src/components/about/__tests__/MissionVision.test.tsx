import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import MissionVision from '../MissionVision';

describe('MissionVision', () => {
  const mockProps = {
    mission: "To provide quality education that nurtures young minds, develops character, and prepares students for success in an ever-changing world.",
    vision: "To be a leading educational institution that inspires excellence, innovation, and lifelong learning in our students.",
    values: [
      "Excellence in Education",
      "Character Development",
      "Innovation and Creativity",
      "Community Service"
    ]
  };

  it('renders mission and vision sections', () => {
    render(<MissionVision {...mockProps} />);
    
    expect(screen.getByText('Our Mission')).toBeInTheDocument();
    expect(screen.getByText('Our Vision')).toBeInTheDocument();
    expect(screen.getByText(mockProps.mission)).toBeInTheDocument();
    expect(screen.getByText(mockProps.vision)).toBeInTheDocument();
  });

  it('renders values section when values are provided', () => {
    render(<MissionVision {...mockProps} />);
    
    expect(screen.getByText('Our Values')).toBeInTheDocument();
    mockProps.values.forEach(value => {
      expect(screen.getByText(value)).toBeInTheDocument();
    });
  });

  it('does not render values section when values array is empty', () => {
    const propsWithoutValues = { ...mockProps, values: [] };
    render(<MissionVision {...propsWithoutValues} />);
    
    expect(screen.queryByText('Our Values')).not.toBeInTheDocument();
  });

  it('renders mission and vision with proper styling', () => {
    render(<MissionVision {...mockProps} />);
    
    const missionSection = screen.getByText('Our Mission').closest('div');
    const visionSection = screen.getByText('Our Vision').closest('div');
    
    expect(missionSection).toHaveClass('bg-blue-50');
    expect(visionSection).toHaveClass('bg-green-50');
  });

  it('renders values in a grid layout', () => {
    render(<MissionVision {...mockProps} />);
    
    const valuesContainer = screen.getByText('Our Values').parentElement?.querySelector('.grid');
    expect(valuesContainer).toHaveClass('md:grid-cols-2', 'lg:grid-cols-3');
  });

  it('handles empty mission and vision text', () => {
    const emptyProps = { mission: "", vision: "", values: [] };
    render(<MissionVision {...emptyProps} />);
    
    expect(screen.getByText('Our Mission')).toBeInTheDocument();
    expect(screen.getByText('Our Vision')).toBeInTheDocument();
  });

  it('renders SVG icons for each section', () => {
    const { container } = render(<MissionVision {...mockProps} />);
    
    const svgElements = container.querySelectorAll('svg');
    expect(svgElements.length).toBeGreaterThan(0);
  });
});
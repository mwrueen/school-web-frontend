import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import StatsCard from '../StatsCard';

describe('StatsCard', () => {
  const defaultProps = {
    title: 'Total Students',
    value: 1234,
    color: 'blue' as const,
    icon: '👥'
  };

  it('renders title and value correctly', () => {
    render(<StatsCard {...defaultProps} />);
    
    expect(screen.getByText('Total Students')).toBeInTheDocument();
    expect(screen.getByText('1,234')).toBeInTheDocument();
  });

  it('renders icon when provided', () => {
    render(<StatsCard {...defaultProps} />);
    
    expect(screen.getByText('👥')).toBeInTheDocument();
  });

  it('renders without icon when not provided', () => {
    const { icon, ...propsWithoutIcon } = defaultProps;
    render(<StatsCard {...propsWithoutIcon} />);
    
    expect(screen.getByText('Total Students')).toBeInTheDocument();
    expect(screen.getByText('1,234')).toBeInTheDocument();
    expect(screen.queryByText('👥')).not.toBeInTheDocument();
  });

  it('applies correct color classes for blue', () => {
    render(<StatsCard {...defaultProps} color="blue" />);
    
    const valueElement = screen.getByText('1,234');
    expect(valueElement).toHaveClass('text-blue-600');
  });

  it('applies correct color classes for green', () => {
    render(<StatsCard {...defaultProps} color="green" />);
    
    const valueElement = screen.getByText('1,234');
    expect(valueElement).toHaveClass('text-green-600');
  });

  it('applies correct color classes for purple', () => {
    render(<StatsCard {...defaultProps} color="purple" />);
    
    const valueElement = screen.getByText('1,234');
    expect(valueElement).toHaveClass('text-purple-600');
  });

  it('applies correct color classes for red', () => {
    render(<StatsCard {...defaultProps} color="red" />);
    
    const valueElement = screen.getByText('1,234');
    expect(valueElement).toHaveClass('text-red-600');
  });

  it('applies correct color classes for orange', () => {
    render(<StatsCard {...defaultProps} color="orange" />);
    
    const valueElement = screen.getByText('1,234');
    expect(valueElement).toHaveClass('text-orange-600');
  });

  it('formats large numbers with commas', () => {
    render(<StatsCard {...defaultProps} value={1234567} />);
    
    expect(screen.getByText('1,234,567')).toBeInTheDocument();
  });

  it('handles zero value', () => {
    render(<StatsCard {...defaultProps} value={0} />);
    
    expect(screen.getByText('0')).toBeInTheDocument();
  });
});
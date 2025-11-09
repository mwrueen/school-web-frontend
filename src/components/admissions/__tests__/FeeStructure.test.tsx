import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import FeeStructure from '../FeeStructure';
import { FeeStructureItem } from '../../../types';

const mockFeeStructure: FeeStructureItem[] = [
  {
    id: 1,
    category: 'tuition',
    description: 'Annual Tuition Fee',
    amount: 5000,
    currency: 'USD',
    grade_levels: ['Grade 1', 'Grade 2'],
    is_mandatory: true,
    payment_schedule: 'Annual'
  },
  {
    id: 2,
    category: 'tuition',
    description: 'Registration Fee',
    amount: 200,
    currency: 'USD',
    grade_levels: ['Grade 1', 'Grade 2'],
    is_mandatory: true,
    payment_schedule: 'One-time'
  },
  {
    id: 3,
    category: 'activities',
    description: 'Sports Activities',
    amount: 300,
    currency: 'USD',
    grade_levels: ['Grade 1'],
    is_mandatory: false,
    payment_schedule: 'Semester'
  },
  {
    id: 4,
    category: 'activities',
    description: 'Music Lessons',
    amount: 400,
    currency: 'USD',
    grade_levels: ['Grade 2'],
    is_mandatory: false,
    payment_schedule: 'Monthly'
  }
];

const mockAvailableGrades = ['Grade 1', 'Grade 2', 'Grade 3'];

describe('FeeStructure', () => {
  it('renders loading state correctly', () => {
    render(
      <FeeStructure 
        feeStructure={[]} 
        availableGrades={[]}
        isLoading={true} 
      />
    );
    
    expect(screen.getByText('Fee Structure & Payment Information')).toBeInTheDocument();
    expect(screen.getByRole('generic', { name: /loading/i })).toBeInTheDocument();
  });

  it('renders grade filter and group by controls', () => {
    render(
      <FeeStructure 
        feeStructure={mockFeeStructure} 
        availableGrades={mockAvailableGrades}
        isLoading={false} 
      />
    );
    
    expect(screen.getByLabelText('Grade Level:')).toBeInTheDocument();
    expect(screen.getByLabelText('Group By:')).toBeInTheDocument();
    expect(screen.getByDisplayValue('All Grades')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Category')).toBeInTheDocument();
  });

  it('displays fees grouped by category by default', () => {
    render(
      <FeeStructure 
        feeStructure={mockFeeStructure} 
        availableGrades={mockAvailableGrades}
        isLoading={false} 
      />
    );
    
    expect(screen.getByText(/tuition/i)).toBeInTheDocument();
    expect(screen.getByText(/activities/i)).toBeInTheDocument();
  });

  it('displays fee amounts with correct currency formatting', () => {
    render(
      <FeeStructure 
        feeStructure={mockFeeStructure} 
        availableGrades={mockAvailableGrades}
        isLoading={false} 
      />
    );
    
    expect(screen.getByText('$5,000.00')).toBeInTheDocument();
    expect(screen.getByText('$200.00')).toBeInTheDocument();
    expect(screen.getByText('$300.00')).toBeInTheDocument();
    expect(screen.getByText('$400.00')).toBeInTheDocument();
  });

  it('shows mandatory and optional badges correctly', () => {
    render(
      <FeeStructure 
        feeStructure={mockFeeStructure} 
        availableGrades={mockAvailableGrades}
        isLoading={false} 
      />
    );
    
    const mandatoryBadges = screen.getAllByText('Mandatory');
    const optionalBadges = screen.getAllByText('Optional');
    
    expect(mandatoryBadges).toHaveLength(2); // Tuition and Registration fees
    expect(optionalBadges).toHaveLength(2); // Sports and Music activities
  });

  it('displays payment schedules', () => {
    render(
      <FeeStructure 
        feeStructure={mockFeeStructure} 
        availableGrades={mockAvailableGrades}
        isLoading={false} 
      />
    );
    
    expect(screen.getByText('Payment Schedule: Annual')).toBeInTheDocument();
    expect(screen.getByText('Payment Schedule: One-time')).toBeInTheDocument();
    expect(screen.getByText('Payment Schedule: Semester')).toBeInTheDocument();
    expect(screen.getByText('Payment Schedule: Monthly')).toBeInTheDocument();
  });

  it('filters fees by grade level', () => {
    render(
      <FeeStructure 
        feeStructure={mockFeeStructure} 
        availableGrades={mockAvailableGrades}
        isLoading={false} 
      />
    );
    
    const gradeFilter = screen.getByLabelText('Grade Level:');
    fireEvent.change(gradeFilter, { target: { value: 'Grade 1' } });
    
    // Should show tuition fees (both grades) and sports activities (Grade 1 only)
    expect(screen.getByText('Annual Tuition Fee')).toBeInTheDocument();
    expect(screen.getByText('Registration Fee')).toBeInTheDocument();
    expect(screen.getByText('Sports Activities')).toBeInTheDocument();
    expect(screen.queryByText('Music Lessons')).not.toBeInTheDocument();
  });

  it('groups fees by grade level when selected', () => {
    render(
      <FeeStructure 
        feeStructure={mockFeeStructure} 
        availableGrades={mockAvailableGrades}
        isLoading={false} 
      />
    );
    
    const groupBySelect = screen.getByLabelText('Group By:');
    fireEvent.change(groupBySelect, { target: { value: 'grade' } });
    
    expect(screen.getByText('Grade Grade 1')).toBeInTheDocument();
    expect(screen.getByText('Grade Grade 2')).toBeInTheDocument();
  });

  it('calculates and displays totals correctly', () => {
    render(
      <FeeStructure 
        feeStructure={mockFeeStructure} 
        availableGrades={mockAvailableGrades}
        isLoading={false} 
      />
    );
    
    // Check totals for tuition category
    expect(screen.getAllByText('Mandatory Fees:').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Optional Fees:').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Total (if all selected):').length).toBeGreaterThan(0);
  });

  it('shows payment information section', () => {
    render(
      <FeeStructure 
        feeStructure={mockFeeStructure} 
        availableGrades={mockAvailableGrades}
        isLoading={false} 
      />
    );
    
    expect(screen.getByText('Payment Information')).toBeInTheDocument();
    expect(screen.getByText(/Payment plans are available/i)).toBeInTheDocument();
    expect(screen.getByText(/Early payment discounts/i)).toBeInTheDocument();
    expect(screen.getByText(/Scholarships and financial aid/i)).toBeInTheDocument();
  });

  it('shows no fees message when filtered results are empty', () => {
    render(
      <FeeStructure 
        feeStructure={mockFeeStructure} 
        availableGrades={mockAvailableGrades}
        isLoading={false} 
      />
    );
    
    const gradeFilter = screen.getByLabelText('Grade Level:');
    fireEvent.change(gradeFilter, { target: { value: 'Grade 3' } });
    
    expect(screen.getByText('No fee information available for the selected criteria.')).toBeInTheDocument();
  });

  it('displays applicable grade levels for each fee when grouped by category', () => {
    render(
      <FeeStructure 
        feeStructure={mockFeeStructure} 
        availableGrades={mockAvailableGrades}
        isLoading={false} 
      />
    );
    
    expect(screen.getAllByText(/Applicable to: Grade 1, Grade 2/).length).toBeGreaterThan(0);
    expect(screen.getByText('Applicable to: Grade 1')).toBeInTheDocument();
    expect(screen.getByText('Applicable to: Grade 2')).toBeInTheDocument();
  });

  it('handles empty fee structure gracefully', () => {
    render(
      <FeeStructure 
        feeStructure={[]} 
        availableGrades={mockAvailableGrades}
        isLoading={false} 
      />
    );
    
    expect(screen.getByText('Fee Structure & Payment Information')).toBeInTheDocument();
    expect(screen.getByText('No fee information available for the selected criteria.')).toBeInTheDocument();
  });

  it('updates totals when filtering by grade', () => {
    render(
      <FeeStructure 
        feeStructure={mockFeeStructure} 
        availableGrades={mockAvailableGrades}
        isLoading={false} 
      />
    );
    
    const gradeFilter = screen.getByLabelText('Grade Level:');
    fireEvent.change(gradeFilter, { target: { value: 'Grade 1' } });
    
    // Totals should be recalculated for Grade 1 only
    // Grade 1 has: Tuition ($5000), Registration ($200), Sports ($300)
    // Mandatory: $5200, Optional: $300
    expect(screen.getAllByText('$5,200.00').length).toBeGreaterThan(0);
    expect(screen.getAllByText('$300.00').length).toBeGreaterThan(0);
  });
});
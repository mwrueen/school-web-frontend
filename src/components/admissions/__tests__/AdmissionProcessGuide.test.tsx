import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import AdmissionProcessGuide from '../AdmissionProcessGuide';
import { AdmissionStep } from '../../../types';

const mockSteps: AdmissionStep[] = [
  {
    id: 1,
    step_number: 1,
    title: 'Submit Application',
    description: 'Complete and submit the online application form',
    requirements: ['Valid email address', 'Personal information', 'Academic records'],
    estimated_duration: '30 minutes',
    is_completed: false
  },
  {
    id: 2,
    step_number: 2,
    title: 'Document Verification',
    description: 'Upload required documents for verification',
    requirements: ['Birth certificate', 'Previous school records', 'Medical certificate'],
    estimated_duration: '1 hour',
    is_completed: true
  },
  {
    id: 3,
    step_number: 3,
    title: 'Entrance Exam',
    description: 'Attend the entrance examination',
    requirements: ['Admit card', 'Photo ID', 'Writing materials'],
    estimated_duration: '2 hours',
    is_completed: false
  }
];

describe('AdmissionProcessGuide', () => {
  it('renders loading state correctly', () => {
    render(<AdmissionProcessGuide steps={[]} isLoading={true} />);
    
    expect(screen.getByText('Interactive Admission Process Guide')).toBeInTheDocument();
    expect(screen.getByRole('generic', { name: /loading/i })).toBeInTheDocument();
  });

  it('renders admission steps correctly', () => {
    render(<AdmissionProcessGuide steps={mockSteps} isLoading={false} />);
    
    expect(screen.getByText('Interactive Admission Process Guide')).toBeInTheDocument();
    expect(screen.getByText('Submit Application')).toBeInTheDocument();
    expect(screen.getByText('Document Verification')).toBeInTheDocument();
    expect(screen.getByText('Entrance Exam')).toBeInTheDocument();
  });

  it('displays step numbers and completion status correctly', () => {
    render(<AdmissionProcessGuide steps={mockSteps} isLoading={false} />);
    
    // Check step numbers
    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    
    // Check completion status (step 2 is completed, should show checkmark)
    expect(screen.getByText('✓')).toBeInTheDocument();
  });

  it('shows estimated duration for each step', () => {
    render(<AdmissionProcessGuide steps={mockSteps} isLoading={false} />);
    
    expect(screen.getByText('30 minutes')).toBeInTheDocument();
    expect(screen.getByText('1 hour')).toBeInTheDocument();
    expect(screen.getByText('2 hours')).toBeInTheDocument();
  });

  it('expands and collapses step details when clicked', () => {
    render(<AdmissionProcessGuide steps={mockSteps} isLoading={false} />);
    
    const firstStepButton = screen.getByRole('button', { name: /Submit Application/i });
    
    // Initially, requirements should not be visible
    expect(screen.queryByText('Valid email address')).not.toBeInTheDocument();
    
    // Click to expand
    fireEvent.click(firstStepButton);
    
    // Requirements should now be visible
    expect(screen.getByText('Requirements:')).toBeInTheDocument();
    expect(screen.getByText('Valid email address')).toBeInTheDocument();
    expect(screen.getByText('Personal information')).toBeInTheDocument();
    expect(screen.getByText('Academic records')).toBeInTheDocument();
    
    // Click again to collapse
    fireEvent.click(firstStepButton);
    
    // Requirements should be hidden again
    expect(screen.queryByText('Valid email address')).not.toBeInTheDocument();
  });

  it('displays all requirements for expanded step', () => {
    render(<AdmissionProcessGuide steps={mockSteps} isLoading={false} />);
    
    const secondStepButton = screen.getByRole('button', { name: /Document Verification/i });
    fireEvent.click(secondStepButton);
    
    expect(screen.getByText('Birth certificate')).toBeInTheDocument();
    expect(screen.getByText('Previous school records')).toBeInTheDocument();
    expect(screen.getByText('Medical certificate')).toBeInTheDocument();
  });

  it('shows important note section', () => {
    render(<AdmissionProcessGuide steps={mockSteps} isLoading={false} />);
    
    expect(screen.getByText('Important Note')).toBeInTheDocument();
    expect(screen.getByText(/Please complete each step in order/i)).toBeInTheDocument();
  });

  it('handles empty steps array', () => {
    render(<AdmissionProcessGuide steps={[]} isLoading={false} />);
    
    expect(screen.getByText('Interactive Admission Process Guide')).toBeInTheDocument();
    expect(screen.getByText('Important Note')).toBeInTheDocument();
  });

  it('applies correct styling for completed steps', () => {
    render(<AdmissionProcessGuide steps={mockSteps} isLoading={false} />);
    
    const completedStepButton = screen.getByRole('button', { name: /Document Verification/i });
    const completedStepIcon = completedStepButton.querySelector('.bg-green-500');
    
    expect(completedStepIcon).toBeInTheDocument();
    expect(completedStepIcon).toHaveTextContent('✓');
  });

  it('applies correct styling for incomplete steps', () => {
    render(<AdmissionProcessGuide steps={mockSteps} isLoading={false} />);
    
    const incompleteStepButton = screen.getByRole('button', { name: /Submit Application/i });
    const incompleteStepIcon = incompleteStepButton.querySelector('.bg-gray-400');
    
    expect(incompleteStepIcon).toBeInTheDocument();
    expect(incompleteStepIcon).toHaveTextContent('1');
  });

  it('rotates arrow icon when step is expanded', () => {
    render(<AdmissionProcessGuide steps={mockSteps} isLoading={false} />);
    
    const firstStepButton = screen.getByRole('button', { name: /Submit Application/i });
    const arrowIcon = firstStepButton.querySelector('svg');
    
    // Initially not rotated
    expect(arrowIcon).not.toHaveClass('rotate-180');
    
    // Click to expand
    fireEvent.click(firstStepButton);
    
    // Should be rotated
    expect(arrowIcon).toHaveClass('rotate-180');
  });
});
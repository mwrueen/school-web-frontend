import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import ScheduleForm from '../ScheduleForm';
import { ClassInfo, Subject } from '../../../types';

describe('ScheduleForm', () => {
  const mockClasses: ClassInfo[] = [
    { id: 1, name: 'Grade 10A', grade_level: '10', academic_year: '2024-2025' },
    { id: 2, name: 'Grade 9B', grade_level: '9', academic_year: '2024-2025' }
  ];

  const mockSubjects: Subject[] = [
    { id: 1, name: 'Mathematics', code: 'MATH', description: 'Math' },
    { id: 2, name: 'Science', code: 'SCI', description: 'Science' }
  ];

  const mockOnSubmit = jest.fn();
  const mockOnCancel = jest.fn();

  beforeEach(() => {
    mockOnSubmit.mockClear();
    mockOnCancel.mockClear();
  });

  it('renders form fields correctly', () => {
    render(
      <ScheduleForm
        classes={mockClasses}
        subjects={mockSubjects}
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
      />
    );

    expect(screen.getByText('Create New Schedule')).toBeInTheDocument();
    expect(screen.getByLabelText(/Class/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Subject/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Day of Week/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Start Time/)).toBeInTheDocument();
    expect(screen.getByLabelText(/End Time/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Room/)).toBeInTheDocument();
  });

  it('shows validation errors for required fields', () => {
    render(
      <ScheduleForm
        classes={mockClasses}
        subjects={mockSubjects}
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
      />
    );

    const submitButton = screen.getByText('Create Schedule');
    fireEvent.click(submitButton);

    expect(screen.getByText('Please select a class')).toBeInTheDocument();
    expect(screen.getByText('Please select a subject')).toBeInTheDocument();
    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  it('calls onCancel when cancel button is clicked', () => {
    render(
      <ScheduleForm
        classes={mockClasses}
        subjects={mockSubjects}
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
      />
    );

    const cancelButton = screen.getByText('Cancel');
    fireEvent.click(cancelButton);

    expect(mockOnCancel).toHaveBeenCalled();
  });
});
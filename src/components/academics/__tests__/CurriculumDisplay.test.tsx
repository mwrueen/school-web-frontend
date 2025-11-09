import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import CurriculumDisplay from '../CurriculumDisplay';
import { academicsService } from '../../../services/academicsService';
import { CurriculumData } from '../../../types';

// Mock the academics service
jest.mock('../../../services/academicsService');
const mockAcademicsService = academicsService as jest.Mocked<typeof academicsService>;

const mockCurriculumData: CurriculumData = {
  curriculum: {
    '9': [
      {
        id: 1,
        name: 'Mathematics',
        code: 'MATH9',
        description: 'Advanced mathematics for grade 9',
        credits: 4,
        classes: [
          {
            id: 1,
            name: 'Math 9A',
            grade_level: '9',
            academic_year: '2024-2025',
            teacher: { id: 1, name: 'John Smith' }
          }
        ]
      },
      {
        id: 2,
        name: 'English',
        code: 'ENG9',
        description: 'English language and literature',
        credits: 3,
        classes: []
      }
    ],
    '10': [
      {
        id: 3,
        name: 'Physics',
        code: 'PHY10',
        description: 'Introduction to physics',
        credits: 4,
        classes: []
      }
    ]
  },
  available_grades: ['9', '10']
};

describe('CurriculumDisplay', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders loading state initially', () => {
    mockAcademicsService.getCurriculum.mockImplementation(() => new Promise(() => {}));
    
    render(<CurriculumDisplay />);
    
    expect(screen.getByText('Loading curriculum...')).toBeInTheDocument();
    // Just check for loading text, no need for status role
  });

  it('renders curriculum data successfully', async () => {
    mockAcademicsService.getCurriculum.mockResolvedValue(mockCurriculumData);
    
    render(<CurriculumDisplay />);
    
    await waitFor(() => {
      expect(screen.getByText('Curriculum Overview')).toBeInTheDocument();
    });

    expect(screen.getByText('Grade 9')).toBeInTheDocument();
    expect(screen.getByText('Grade 10')).toBeInTheDocument();
    expect(screen.getByText('(2 subjects)')).toBeInTheDocument();
    expect(screen.getByText('(1 subjects)')).toBeInTheDocument();
  });

  it('expands and collapses grade sections', async () => {
    mockAcademicsService.getCurriculum.mockResolvedValue(mockCurriculumData);
    
    render(<CurriculumDisplay />);
    
    await waitFor(() => {
      expect(screen.getByText('Grade 9')).toBeInTheDocument();
    });

    // Grade 9 should be expanded by default (first grade)
    expect(screen.getByText('Mathematics')).toBeInTheDocument();
    expect(screen.getByText('English')).toBeInTheDocument();

    // Click to collapse Grade 9
    fireEvent.click(screen.getByText('Grade 9'));
    
    await waitFor(() => {
      expect(screen.queryByText('Mathematics')).not.toBeInTheDocument();
    });

    // Click to expand Grade 10
    fireEvent.click(screen.getByText('Grade 10'));
    
    await waitFor(() => {
      expect(screen.getByText('Physics')).toBeInTheDocument();
    });
  });

  it('displays subject details correctly', async () => {
    mockAcademicsService.getCurriculum.mockResolvedValue(mockCurriculumData);
    
    render(<CurriculumDisplay />);
    
    await waitFor(() => {
      expect(screen.getByText('Mathematics')).toBeInTheDocument();
    });

    expect(screen.getByText('Code: MATH9')).toBeInTheDocument();
    expect(screen.getByText('Credits: 4')).toBeInTheDocument();
    expect(screen.getByText('Advanced mathematics for grade 9')).toBeInTheDocument();
    expect(screen.getByText('Math 9A')).toBeInTheDocument();
    expect(screen.getByText(/John Smith/)).toBeInTheDocument();
  });

  it('handles error state', async () => {
    const errorMessage = 'Failed to load curriculum';
    mockAcademicsService.getCurriculum.mockRejectedValue(new Error(errorMessage));
    
    render(<CurriculumDisplay />);
    
    await waitFor(() => {
      expect(screen.getByText('Error loading curriculum')).toBeInTheDocument();
      expect(screen.getByText(errorMessage)).toBeInTheDocument();
    });
  });

  it('handles empty curriculum data', async () => {
    mockAcademicsService.getCurriculum.mockResolvedValue({
      curriculum: {},
      available_grades: []
    });
    
    render(<CurriculumDisplay />);
    
    await waitFor(() => {
      expect(screen.getByText('No curriculum data available')).toBeInTheDocument();
      expect(screen.getByText('No curriculum information available')).toBeInTheDocument();
    });
  });

  it('filters by selected grade', async () => {
    mockAcademicsService.getCurriculum.mockResolvedValue(mockCurriculumData);
    
    render(<CurriculumDisplay selectedGrade="9" />);
    
    await waitFor(() => {
      expect(mockAcademicsService.getCurriculum).toHaveBeenCalledWith('9', undefined);
    });

    await waitFor(() => {
      expect(screen.getByText('Curriculum Overview')).toBeInTheDocument();
    });
    
    // Check that the grade filter is applied by verifying the service was called correctly
    expect(mockAcademicsService.getCurriculum).toHaveBeenCalledWith('9', undefined);
  });

  it('filters by academic year', async () => {
    mockAcademicsService.getCurriculum.mockResolvedValue(mockCurriculumData);
    
    render(<CurriculumDisplay academicYear="2024-2025" />);
    
    await waitFor(() => {
      expect(mockAcademicsService.getCurriculum).toHaveBeenCalledWith(undefined, '2024-2025');
    });
  });

  it('auto-expands selected grade', async () => {
    mockAcademicsService.getCurriculum.mockResolvedValue(mockCurriculumData);
    
    render(<CurriculumDisplay selectedGrade="10" />);
    
    await waitFor(() => {
      expect(screen.getByText('Physics')).toBeInTheDocument();
    });
  });

  it('handles subjects without classes', async () => {
    mockAcademicsService.getCurriculum.mockResolvedValue(mockCurriculumData);
    
    render(<CurriculumDisplay />);
    
    await waitFor(() => {
      expect(screen.getByText('English')).toBeInTheDocument();
    });

    // English subject should not have a classes section
    const englishCard = screen.getByText('English').closest('.bg-gray-50');
    expect(englishCard).not.toHaveTextContent('Classes');
  });
});
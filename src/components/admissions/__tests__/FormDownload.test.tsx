import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import FormDownload from '../FormDownload';
import { AdmissionForm } from '../../../types';
import { admissionsService } from '../../../services/admissionsService';

// Mock the admissions service
jest.mock('../../../services/admissionsService');
const mockedAdmissionsService = admissionsService as jest.Mocked<typeof admissionsService>;

const mockForms: AdmissionForm[] = [
  {
    id: 1,
    title: 'Application Form',
    description: 'Main application form for admission',
    file_type: 'pdf',
    file_size: 1024000, // 1MB
    download_url: '/forms/application.pdf',
    grade_levels: ['Grade 1', 'Grade 2'],
    is_required: true,
    updated_at: '2024-01-15T10:00:00Z'
  },
  {
    id: 2,
    title: 'Medical Certificate',
    description: 'Health certificate from registered doctor',
    file_type: 'pdf',
    file_size: 512000, // 512KB
    download_url: '/forms/medical.pdf',
    grade_levels: ['Grade 1'],
    is_required: true,
    updated_at: '2024-01-10T14:30:00Z'
  },
  {
    id: 3,
    title: 'Activity Preference Form',
    description: 'Optional form for extracurricular activities',
    file_type: 'docx',
    file_size: 256000, // 256KB
    download_url: '/forms/activities.docx',
    grade_levels: ['Grade 2'],
    is_required: false,
    updated_at: '2024-01-20T09:15:00Z'
  }
];

const mockAvailableGrades = ['Grade 1', 'Grade 2', 'Grade 3'];

// Mock URL.createObjectURL and URL.revokeObjectURL
global.URL.createObjectURL = jest.fn(() => 'mock-url');
global.URL.revokeObjectURL = jest.fn();

// Mock document.createElement and appendChild/removeChild
const mockLink = {
  href: '',
  download: '',
  click: jest.fn()
};
document.createElement = jest.fn(() => mockLink as any);
document.body.appendChild = jest.fn();
document.body.removeChild = jest.fn();

describe('FormDownload', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders loading state correctly', () => {
    render(
      <FormDownload 
        forms={[]} 
        availableGrades={[]}
        isLoading={true} 
      />
    );
    
    expect(screen.getByText('Admission Forms & Documents')).toBeInTheDocument();
    expect(screen.getByRole('generic', { name: /loading/i })).toBeInTheDocument();
  });

  it('renders grade filter dropdown', () => {
    render(
      <FormDownload 
        forms={mockForms} 
        availableGrades={mockAvailableGrades}
        isLoading={false} 
      />
    );
    
    expect(screen.getByLabelText('Filter by Grade Level:')).toBeInTheDocument();
    expect(screen.getByDisplayValue('All Grades')).toBeInTheDocument();
  });

  it('separates required and optional forms', () => {
    render(
      <FormDownload 
        forms={mockForms} 
        availableGrades={mockAvailableGrades}
        isLoading={false} 
      />
    );
    
    expect(screen.getByText('Required Forms (2)')).toBeInTheDocument();
    expect(screen.getByText('Optional Forms (1)')).toBeInTheDocument();
  });

  it('displays form information correctly', () => {
    render(
      <FormDownload 
        forms={mockForms} 
        availableGrades={mockAvailableGrades}
        isLoading={false} 
      />
    );
    
    expect(screen.getByText('Application Form')).toBeInTheDocument();
    expect(screen.getByText('Main application form for admission')).toBeInTheDocument();
    expect(screen.getByText('Type: PDF')).toBeInTheDocument();
    expect(screen.getByText('Size: 1000 KB')).toBeInTheDocument();
  });

  it('formats file sizes correctly', () => {
    render(
      <FormDownload 
        forms={mockForms} 
        availableGrades={mockAvailableGrades}
        isLoading={false} 
      />
    );
    
    expect(screen.getByText('Size: 1000 KB')).toBeInTheDocument(); // 1024000 bytes
    expect(screen.getByText('Size: 500 KB')).toBeInTheDocument(); // 512000 bytes
    expect(screen.getByText('Size: 250 KB')).toBeInTheDocument(); // 256000 bytes
  });

  it('formats dates correctly', () => {
    render(
      <FormDownload 
        forms={mockForms} 
        availableGrades={mockAvailableGrades}
        isLoading={false} 
      />
    );
    
    expect(screen.getByText('Updated: Jan 15, 2024')).toBeInTheDocument();
    expect(screen.getByText('Updated: Jan 10, 2024')).toBeInTheDocument();
    expect(screen.getByText('Updated: Jan 20, 2024')).toBeInTheDocument();
  });

  it('displays correct file icons for different file types', () => {
    render(
      <FormDownload 
        forms={mockForms} 
        availableGrades={mockAvailableGrades}
        isLoading={false} 
      />
    );
    
    // Check that SVG icons are rendered (we can't easily test the specific icon type)
    const icons = screen.getAllByRole('img', { hidden: true });
    expect(icons.length).toBeGreaterThan(0);
  });

  it('filters forms by grade level', () => {
    render(
      <FormDownload 
        forms={mockForms} 
        availableGrades={mockAvailableGrades}
        isLoading={false} 
      />
    );
    
    const gradeFilter = screen.getByLabelText('Filter by Grade Level:');
    fireEvent.change(gradeFilter, { target: { value: 'Grade 1' } });
    
    expect(screen.getByText('Application Form')).toBeInTheDocument();
    expect(screen.getByText('Medical Certificate')).toBeInTheDocument();
    expect(screen.queryByText('Activity Preference Form')).not.toBeInTheDocument();
  });

  it('handles form download successfully', async () => {
    const mockBlob = new Blob(['mock file content'], { type: 'application/pdf' });
    mockedAdmissionsService.downloadForm.mockResolvedValue(mockBlob);

    render(
      <FormDownload 
        forms={mockForms} 
        availableGrades={mockAvailableGrades}
        isLoading={false} 
      />
    );
    
    const downloadButton = screen.getAllByText('Download')[0];
    fireEvent.click(downloadButton);
    
    await waitFor(() => {
      expect(mockedAdmissionsService.downloadForm).toHaveBeenCalledWith(1);
    });
    
    expect(global.URL.createObjectURL).toHaveBeenCalledWith(mockBlob);
    expect(mockLink.click).toHaveBeenCalled();
    expect(global.URL.revokeObjectURL).toHaveBeenCalled();
  });

  it('shows loading state during download', async () => {
    mockedAdmissionsService.downloadForm.mockImplementation(() => 
      new Promise(resolve => setTimeout(() => resolve(new Blob()), 100))
    );

    render(
      <FormDownload 
        forms={mockForms} 
        availableGrades={mockAvailableGrades}
        isLoading={false} 
      />
    );
    
    const downloadButton = screen.getAllByText('Download')[0];
    fireEvent.click(downloadButton);
    
    expect(screen.getByText('Downloading...')).toBeInTheDocument();
    
    await waitFor(() => {
      expect(screen.queryByText('Downloading...')).not.toBeInTheDocument();
    });
  });

  it('handles download error gracefully', async () => {
    mockedAdmissionsService.downloadForm.mockRejectedValue(new Error('Download failed'));
    
    // Mock window.alert
    const alertSpy = jest.spyOn(window, 'alert').mockImplementation(() => {});

    render(
      <FormDownload 
        forms={mockForms} 
        availableGrades={mockAvailableGrades}
        isLoading={false} 
      />
    );
    
    const downloadButton = screen.getAllByText('Download')[0];
    fireEvent.click(downloadButton);
    
    await waitFor(() => {
      expect(alertSpy).toHaveBeenCalledWith('Failed to download form. Please try again.');
    });
    
    alertSpy.mockRestore();
  });

  it('displays grade levels for each form', () => {
    render(
      <FormDownload 
        forms={mockForms} 
        availableGrades={mockAvailableGrades}
        isLoading={false} 
      />
    );
    
    expect(screen.getByText('Grades: Grade 1, Grade 2')).toBeInTheDocument();
    expect(screen.getByText('Grades: Grade 1')).toBeInTheDocument();
    expect(screen.getByText('Grades: Grade 2')).toBeInTheDocument();
  });

  it('shows download all button when forms are available', () => {
    render(
      <FormDownload 
        forms={mockForms} 
        availableGrades={mockAvailableGrades}
        isLoading={false} 
      />
    );
    
    expect(screen.getByText('Download All Forms (3)')).toBeInTheDocument();
  });

  it('disables download all button during individual downloads', async () => {
    mockedAdmissionsService.downloadForm.mockImplementation(() => 
      new Promise(resolve => setTimeout(() => resolve(new Blob()), 100))
    );

    render(
      <FormDownload 
        forms={mockForms} 
        availableGrades={mockAvailableGrades}
        isLoading={false} 
      />
    );
    
    const downloadButton = screen.getAllByText('Download')[0];
    fireEvent.click(downloadButton);
    
    const downloadAllButton = screen.getByText('Download All Forms (3)');
    expect(downloadAllButton).toBeDisabled();
  });

  it('shows no forms message when filtered results are empty', () => {
    render(
      <FormDownload 
        forms={mockForms} 
        availableGrades={mockAvailableGrades}
        isLoading={false} 
      />
    );
    
    const gradeFilter = screen.getByLabelText('Filter by Grade Level:');
    fireEvent.change(gradeFilter, { target: { value: 'Grade 3' } });
    
    expect(screen.getByText('No forms available for the selected grade level.')).toBeInTheDocument();
  });

  it('applies correct styling for required vs optional forms', () => {
    render(
      <FormDownload 
        forms={mockForms} 
        availableGrades={mockAvailableGrades}
        isLoading={false} 
      />
    );
    
    // Required forms should have red styling
    const requiredSection = screen.getByText('Application Form').closest('.bg-red-50');
    expect(requiredSection).toBeInTheDocument();
    
    // Optional forms should have normal styling
    const optionalSection = screen.getByText('Activity Preference Form').closest('.hover\\:bg-gray-50');
    expect(optionalSection).toBeInTheDocument();
  });
});
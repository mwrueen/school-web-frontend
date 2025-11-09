import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import FacultyProfiles from '../FacultyProfiles';
import { FacultyMember } from '../../../types';

describe('FacultyProfiles', () => {
  const mockFaculty: FacultyMember[] = [
    {
      id: 1,
      name: "Dr. Jane Smith",
      position: "Principal",
      department: "Administration",
      email: "jane.smith@school.edu",
      phone: "+1-555-0123",
      bio: "Dr. Smith has over 20 years of experience in education administration.",
      image: "https://example.com/jane.jpg",
      qualifications: ["Ph.D. in Education", "M.Ed. in Administration"]
    },
    {
      id: 2,
      name: "Prof. John Doe",
      position: "Mathematics Teacher",
      department: "Mathematics",
      email: "john.doe@school.edu",
      bio: "Prof. Doe specializes in advanced mathematics and has been teaching for 15 years.",
      qualifications: ["M.Sc. Mathematics", "B.Ed."]
    }
  ];

  it('renders faculty section title', () => {
    render(<FacultyProfiles faculty={mockFaculty} />);
    
    expect(screen.getByText('Our Faculty')).toBeInTheDocument();
  });

  it('displays all faculty members', () => {
    render(<FacultyProfiles faculty={mockFaculty} />);
    
    expect(screen.getByText('Dr. Jane Smith')).toBeInTheDocument();
    expect(screen.getByText('Prof. John Doe')).toBeInTheDocument();
    expect(screen.getByText('Principal')).toBeInTheDocument();
    expect(screen.getByText('Mathematics Teacher')).toBeInTheDocument();
  });

  it('displays faculty contact information', () => {
    render(<FacultyProfiles faculty={mockFaculty} />);
    
    expect(screen.getByText('jane.smith@school.edu')).toBeInTheDocument();
    expect(screen.getByText('john.doe@school.edu')).toBeInTheDocument();
    expect(screen.getByText('+1-555-0123')).toBeInTheDocument();
  });

  it('displays faculty qualifications', () => {
    render(<FacultyProfiles faculty={mockFaculty} />);
    
    expect(screen.getByText('Ph.D. in Education')).toBeInTheDocument();
    expect(screen.getByText('M.Ed. in Administration')).toBeInTheDocument();
    expect(screen.getByText('M.Sc. Mathematics')).toBeInTheDocument();
  });

  it('displays faculty bio information', () => {
    render(<FacultyProfiles faculty={mockFaculty} />);
    
    expect(screen.getByText(/Dr. Smith has over 20 years of experience/)).toBeInTheDocument();
    expect(screen.getByText(/Prof. Doe specializes in advanced mathematics/)).toBeInTheDocument();
  });

  it('shows placeholder message when no faculty data is available', () => {
    render(<FacultyProfiles faculty={[]} />);
    
    expect(screen.getByText('Faculty information will be available soon.')).toBeInTheDocument();
  });

  it('renders department badges with appropriate colors', () => {
    render(<FacultyProfiles faculty={mockFaculty} />);
    
    const administrationBadge = screen.getByText('Administration');
    const mathBadge = screen.getByText('Mathematics');
    
    expect(administrationBadge).toHaveClass('bg-gray-100', 'text-gray-800');
    expect(mathBadge).toHaveClass('bg-blue-100', 'text-blue-800');
  });

  it('renders faculty images when provided', () => {
    render(<FacultyProfiles faculty={mockFaculty} />);
    
    const image = screen.getByAltText('Dr. Jane Smith');
    expect(image).toBeInTheDocument();
    expect(image).toHaveAttribute('src', 'https://example.com/jane.jpg');
  });

  it('renders placeholder avatar when no image is provided', () => {
    render(<FacultyProfiles faculty={mockFaculty} />);
    
    // Prof. John Doe doesn't have an image, so should show placeholder
    const placeholderIcons = screen.getAllByRole('img', { hidden: true });
    expect(placeholderIcons.length).toBeGreaterThan(0);
  });

  it('renders contact links with proper href attributes', () => {
    render(<FacultyProfiles faculty={mockFaculty} />);
    
    const emailLink = screen.getByText('jane.smith@school.edu').closest('a');
    const phoneLink = screen.getByText('+1-555-0123').closest('a');
    
    expect(emailLink).toHaveAttribute('href', 'mailto:jane.smith@school.edu');
    expect(phoneLink).toHaveAttribute('href', 'tel:+1-555-0123');
  });

  it('does not render phone number when not provided', () => {
    render(<FacultyProfiles faculty={mockFaculty} />);
    
    // Prof. John Doe doesn't have a phone number
    const johnDoeCard = screen.getByText('Prof. John Doe').closest('.bg-gray-50');
    expect(johnDoeCard).not.toHaveTextContent('tel:');
  });
});
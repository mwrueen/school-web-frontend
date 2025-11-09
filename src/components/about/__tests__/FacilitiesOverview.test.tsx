import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import FacilitiesOverview from '../FacilitiesOverview';
import { Facility } from '../../../types';

describe('FacilitiesOverview', () => {
  const mockFacilities: Facility[] = [
    {
      id: 1,
      name: "Science Laboratory",
      description: "State-of-the-art science lab with modern equipment for physics, chemistry, and biology experiments.",
      image: "https://example.com/science-lab.jpg",
      category: "academic"
    },
    {
      id: 2,
      name: "Basketball Court",
      description: "Full-size indoor basketball court with professional flooring and lighting.",
      image: "https://example.com/basketball.jpg",
      category: "sports"
    },
    {
      id: 3,
      name: "Computer Lab",
      description: "Modern computer lab with 30 workstations and high-speed internet connectivity.",
      image: "https://example.com/computer-lab.jpg",
      category: "technology"
    },
    {
      id: 4,
      name: "Main Building",
      description: "Our historic main building houses administrative offices and classrooms.",
      image: "https://example.com/main-building.jpg",
      category: "infrastructure"
    }
  ];

  it('renders facilities section title', () => {
    render(<FacilitiesOverview facilities={mockFacilities} />);
    
    expect(screen.getByText('Our Facilities')).toBeInTheDocument();
  });

  it('displays all category filter buttons', () => {
    render(<FacilitiesOverview facilities={mockFacilities} />);
    
    expect(screen.getByText('All Facilities')).toBeInTheDocument();
    expect(screen.getByText('Academic')).toBeInTheDocument();
    expect(screen.getByText('Sports')).toBeInTheDocument();
    expect(screen.getByText('Infrastructure')).toBeInTheDocument();
    expect(screen.getByText('Technology')).toBeInTheDocument();
  });

  it('displays all facilities by default', () => {
    render(<FacilitiesOverview facilities={mockFacilities} />);
    
    expect(screen.getByText('Science Laboratory')).toBeInTheDocument();
    expect(screen.getByText('Basketball Court')).toBeInTheDocument();
    expect(screen.getByText('Computer Lab')).toBeInTheDocument();
    expect(screen.getByText('Main Building')).toBeInTheDocument();
  });

  it('filters facilities by category when category button is clicked', () => {
    render(<FacilitiesOverview facilities={mockFacilities} />);
    
    // Click on Academic category
    fireEvent.click(screen.getByText('Academic'));
    
    expect(screen.getByText('Science Laboratory')).toBeInTheDocument();
    expect(screen.queryByText('Basketball Court')).not.toBeInTheDocument();
    expect(screen.queryByText('Computer Lab')).not.toBeInTheDocument();
    expect(screen.queryByText('Main Building')).not.toBeInTheDocument();
  });

  it('shows active state for selected category button', () => {
    render(<FacilitiesOverview facilities={mockFacilities} />);
    
    const allButton = screen.getByText('All Facilities');
    const academicButton = screen.getByText('Academic');
    
    // Initially "All Facilities" should be active
    expect(allButton).toHaveClass('bg-blue-600', 'text-white');
    expect(academicButton).toHaveClass('bg-gray-100', 'text-gray-700');
    
    // Click Academic button
    fireEvent.click(academicButton);
    
    expect(allButton).toHaveClass('bg-gray-100', 'text-gray-700');
    expect(academicButton).toHaveClass('bg-blue-600', 'text-white');
  });

  it('displays facility information correctly', () => {
    render(<FacilitiesOverview facilities={mockFacilities} />);
    
    expect(screen.getByText('Science Laboratory')).toBeInTheDocument();
    expect(screen.getByText(/State-of-the-art science lab/)).toBeInTheDocument();
    expect(screen.getByText('academic')).toBeInTheDocument();
  });

  it('renders facility images with correct src attributes', () => {
    render(<FacilitiesOverview facilities={mockFacilities} />);
    
    const scienceLabImage = screen.getByAltText('Science Laboratory');
    expect(scienceLabImage).toHaveAttribute('src', 'https://example.com/science-lab.jpg');
  });

  it('handles image loading errors with fallback', () => {
    render(<FacilitiesOverview facilities={mockFacilities} />);
    
    const image = screen.getByAltText('Science Laboratory');
    
    // Simulate image error
    fireEvent.error(image);
    
    expect(image).toHaveAttribute('src', expect.stringContaining('data:image/svg+xml'));
  });

  it('shows placeholder message when no facilities are available', () => {
    render(<FacilitiesOverview facilities={[]} />);
    
    expect(screen.getByText('Facility information will be available soon.')).toBeInTheDocument();
  });

  it('shows category-specific placeholder when filtered category has no facilities', () => {
    const limitedFacilities = mockFacilities.filter(f => f.category !== 'sports');
    render(<FacilitiesOverview facilities={limitedFacilities} />);
    
    fireEvent.click(screen.getByText('Sports'));
    
    expect(screen.getByText('No sports facilities available.')).toBeInTheDocument();
  });

  it('applies correct category colors to facility badges', () => {
    render(<FacilitiesOverview facilities={mockFacilities} />);
    
    const academicBadge = screen.getByText('academic');
    const sportsBadge = screen.getByText('sports');
    const techBadge = screen.getByText('technology');
    const infraBadge = screen.getByText('infrastructure');
    
    expect(academicBadge).toHaveClass('bg-blue-100', 'text-blue-800');
    expect(sportsBadge).toHaveClass('bg-green-100', 'text-green-800');
    expect(techBadge).toHaveClass('bg-purple-100', 'text-purple-800');
    expect(infraBadge).toHaveClass('bg-yellow-100', 'text-yellow-800');
  });

  it('maintains responsive grid layout', () => {
    render(<FacilitiesOverview facilities={mockFacilities} />);
    
    const facilitiesGrid = screen.getByText('Science Laboratory').closest('.grid');
    expect(facilitiesGrid).toHaveClass('md:grid-cols-2', 'lg:grid-cols-3');
  });

  it('includes category icons in filter buttons', () => {
    render(<FacilitiesOverview facilities={mockFacilities} />);
    
    expect(screen.getByText('All Facilities')).toHaveTextContent('🏫');
    expect(screen.getByText('Academic')).toHaveTextContent('📚');
    expect(screen.getByText('Sports')).toHaveTextContent('⚽');
    expect(screen.getByText('Infrastructure')).toHaveTextContent('🏗️');
    expect(screen.getByText('Technology')).toHaveTextContent('💻');
  });
});
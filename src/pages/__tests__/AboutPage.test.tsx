import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import AboutPage from '../AboutPage';
import { AboutPageData } from '../../types';

// Mock axios
jest.mock('axios');

// Mock the about service
jest.mock('../../services/aboutService', () => ({
  aboutService: {
    getAboutData: jest.fn()
  }
}));

import { aboutService } from '../../services/aboutService';
const mockedAboutService = aboutService as jest.Mocked<typeof aboutService>;

// Mock the child components
jest.mock('../../components/about/InstitutionalHistory', () => {
  return function MockInstitutionalHistory({ history }: { history: string }) {
    return <div data-testid="institutional-history">{history}</div>;
  };
});

jest.mock('../../components/about/MissionVision', () => {
  return function MockMissionVision({ mission, vision, values }: { mission: string; vision: string; values: string[] }) {
    return (
      <div data-testid="mission-vision">
        <div>{mission}</div>
        <div>{vision}</div>
        <div>{values.join(', ')}</div>
      </div>
    );
  };
});

jest.mock('../../components/about/FacultyProfiles', () => {
  return function MockFacultyProfiles({ faculty }: { faculty: any[] }) {
    return <div data-testid="faculty-profiles">Faculty count: {faculty.length}</div>;
  };
});

jest.mock('../../components/about/FacilitiesOverview', () => {
  return function MockFacilitiesOverview({ facilities }: { facilities: any[] }) {
    return <div data-testid="facilities-overview">Facilities count: {facilities.length}</div>;
  };
});

describe('AboutPage', () => {
  const mockAboutData: AboutPageData = {
    history: "Founded in 1950, our school has been serving the community for over 70 years.",
    mission: "To provide quality education that nurtures young minds.",
    vision: "To be a leading educational institution that inspires excellence.",
    values: ["Excellence in Education", "Character Development", "Innovation"],
    faculty: [
      {
        id: 1,
        name: "Dr. Jane Smith",
        position: "Principal",
        department: "Administration",
        email: "jane@school.edu",
        bio: "Experienced educator",
        qualifications: ["Ph.D. in Education"]
      }
    ],
    facilities: [
      {
        id: 1,
        name: "Science Lab",
        description: "Modern science laboratory",
        image: "lab.jpg",
        category: "academic"
      }
    ]
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders loading state initially', () => {
    mockedAboutService.getAboutData.mockImplementation(() => new Promise(() => {})); // Never resolves
    
    const { container } = render(<AboutPage />);
    
    const loadingSpinner = container.querySelector('.animate-spin');
    expect(loadingSpinner).toBeInTheDocument();
  });

  it('renders about page content when data is loaded successfully', async () => {
    mockedAboutService.getAboutData.mockResolvedValue(mockAboutData);
    
    render(<AboutPage />);
    
    await waitFor(() => {
      expect(screen.getByText('About Our School')).toBeInTheDocument();
    });

    expect(screen.getByText(/Discover our rich history, dedicated faculty/)).toBeInTheDocument();
    expect(screen.getByTestId('mission-vision')).toBeInTheDocument();
    expect(screen.getByTestId('institutional-history')).toBeInTheDocument();
    expect(screen.getByTestId('faculty-profiles')).toBeInTheDocument();
    expect(screen.getByTestId('facilities-overview')).toBeInTheDocument();
  });

  it('passes correct data to child components', async () => {
    mockedAboutService.getAboutData.mockResolvedValue(mockAboutData);
    
    render(<AboutPage />);
    
    await waitFor(() => {
      expect(screen.getByText(mockAboutData.history)).toBeInTheDocument();
    });

    expect(screen.getByText(mockAboutData.mission)).toBeInTheDocument();
    expect(screen.getByText(mockAboutData.vision)).toBeInTheDocument();
    expect(screen.getByText('Excellence in Education, Character Development, Innovation')).toBeInTheDocument();
    expect(screen.getByText('Faculty count: 1')).toBeInTheDocument();
    expect(screen.getByText('Facilities count: 1')).toBeInTheDocument();
  });

  it('handles API error gracefully with fallback data', async () => {
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    mockedAboutService.getAboutData.mockRejectedValue(new Error('API Error'));
    
    render(<AboutPage />);
    
    await waitFor(() => {
      expect(screen.getByText('About Our School')).toBeInTheDocument();
    });

    // Should show error banner
    expect(screen.getByText(/Some information may not be up to date/)).toBeInTheDocument();
    
    // Should still render components with fallback data
    expect(screen.getByTestId('mission-vision')).toBeInTheDocument();
    expect(screen.getByTestId('institutional-history')).toBeInTheDocument();
    expect(screen.getByTestId('faculty-profiles')).toBeInTheDocument();
    expect(screen.getByTestId('facilities-overview')).toBeInTheDocument();
    
    // Should show empty faculty and facilities
    expect(screen.getByText('Faculty count: 0')).toBeInTheDocument();
    expect(screen.getByText('Facilities count: 0')).toBeInTheDocument();

    consoleErrorSpy.mockRestore();
  });

  it('shows error banner when API fails but still renders content', async () => {
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    mockedAboutService.getAboutData.mockRejectedValue(new Error('Network Error'));
    
    render(<AboutPage />);
    
    await waitFor(() => {
      expect(screen.getByText('About Our School')).toBeInTheDocument();
    });

    // Should show error banner
    expect(screen.getByText(/Some information may not be up to date/)).toBeInTheDocument();
    
    // Should still render components with fallback data
    expect(screen.getByTestId('mission-vision')).toBeInTheDocument();
    expect(screen.getByTestId('institutional-history')).toBeInTheDocument();
    expect(screen.getByTestId('faculty-profiles')).toBeInTheDocument();
    expect(screen.getByTestId('facilities-overview')).toBeInTheDocument();

    consoleErrorSpy.mockRestore();
  });

  it('calls aboutService.getAboutData on component mount', async () => {
    mockedAboutService.getAboutData.mockResolvedValue(mockAboutData);
    
    render(<AboutPage />);
    
    await waitFor(() => {
      expect(mockedAboutService.getAboutData).toHaveBeenCalledTimes(1);
    });
  });

  it('renders responsive design classes', async () => {
    mockedAboutService.getAboutData.mockResolvedValue(mockAboutData);
    
    render(<AboutPage />);
    
    await waitFor(() => {
      expect(screen.getByText('About Our School')).toBeInTheDocument();
    });

    const mainTitle = screen.getByText('About Our School');
    expect(mainTitle).toHaveClass('text-4xl', 'md:text-5xl');
    
    const container = screen.getByText('About Our School').closest('.container');
    expect(container).toHaveClass('mx-auto', 'px-4', 'py-8');
  });

  it('renders with proper semantic structure', async () => {
    mockedAboutService.getAboutData.mockResolvedValue(mockAboutData);
    
    render(<AboutPage />);
    
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('About Our School');
    });

    expect(screen.getByText('About Our School')).toBeInTheDocument();
  });
});
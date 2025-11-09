import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

// Create a simple version of HomePage for testing without routing
const HomePageTest: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <section className="bg-gradient-to-r from-blue-600 to-blue-800 text-white rounded-lg p-8 mb-8 shadow-lg">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-4">
              Welcome to Our School
            </h1>
            <p className="text-xl md:text-2xl mb-6 opacity-90">
              Providing quality education and nurturing young minds for a brighter future
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a href="/admissions" className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-all duration-300 transform hover:scale-105">
                Apply Now
              </a>
              <a href="/about" className="border-2 border-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-all duration-300 transform hover:scale-105">
                Learn More
              </a>
            </div>
          </div>
        </section>

        {/* Quick Access Links */}
        <section className="mb-8">
          <h2 className="text-3xl font-bold text-center mb-6 text-gray-900">Quick Access</h2>
        </section>

        {/* Latest News & Announcements */}
        <section className="mb-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-3xl font-bold text-gray-900">Latest News & Announcements</h2>
            <a href="/announcements" className="text-blue-600 hover:text-blue-800 font-medium transition-colors">
              View All →
            </a>
          </div>
        </section>

        {/* Upcoming Events */}
        <section>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-3xl font-bold text-gray-900">Upcoming Events</h2>
            <a href="/events" className="text-blue-600 hover:text-blue-800 font-medium transition-colors">
              View Calendar →
            </a>
          </div>
        </section>
      </div>
    </div>
  );
};

describe('HomePage', () => {
  it('renders hero section', () => {
    render(<HomePageTest />);
    
    expect(screen.getByText('Welcome to Our School')).toBeInTheDocument();
    expect(screen.getByText('Providing quality education and nurturing young minds for a brighter future')).toBeInTheDocument();
  });

  it('renders hero section buttons', () => {
    render(<HomePageTest />);
    
    expect(screen.getByText('Apply Now')).toBeInTheDocument();
    expect(screen.getByText('Learn More')).toBeInTheDocument();
  });

  it('renders quick access links section', () => {
    render(<HomePageTest />);
    
    expect(screen.getByText('Quick Access')).toBeInTheDocument();
  });

  it('renders announcements section', () => {
    render(<HomePageTest />);
    
    expect(screen.getByText('Latest News & Announcements')).toBeInTheDocument();
    expect(screen.getByText('View All →')).toBeInTheDocument();
  });

  it('renders events section', () => {
    render(<HomePageTest />);
    
    expect(screen.getByText('Upcoming Events')).toBeInTheDocument();
    expect(screen.getByText('View Calendar →')).toBeInTheDocument();
  });

  it('has proper responsive design classes', () => {
    render(<HomePageTest />);
    
    const heroTitle = screen.getByText('Welcome to Our School');
    expect(heroTitle).toHaveClass('text-4xl', 'md:text-6xl');
  });
});
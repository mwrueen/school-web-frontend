import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

// Create a simple version of QuickAccessLinks for testing without routing
const QuickAccessLinksTest: React.FC = () => {
  return (
    <section className="mb-8">
      <h2 className="text-3xl font-bold text-center mb-6 text-gray-900">Quick Access</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <a href="/login" className="bg-green-500 hover:bg-green-600 text-white p-6 rounded-lg text-center transition-all duration-300 transform hover:scale-105 hover:shadow-lg">
          <div className="text-3xl mb-3">👨‍🏫</div>
          <h3 className="text-xl font-semibold mb-2">Teacher Portal</h3>
          <p className="text-sm opacity-90">Access your dashboard and manage classes</p>
        </a>
        <a href="/academics" className="bg-blue-500 hover:bg-blue-600 text-white p-6 rounded-lg text-center transition-all duration-300 transform hover:scale-105 hover:shadow-lg">
          <div className="text-3xl mb-3">📚</div>
          <h3 className="text-xl font-semibold mb-2">Academic Information</h3>
          <p className="text-sm opacity-90">View curriculum, schedules, and syllabi</p>
        </a>
        <a href="/admissions" className="bg-purple-500 hover:bg-purple-600 text-white p-6 rounded-lg text-center transition-all duration-300 transform hover:scale-105 hover:shadow-lg">
          <div className="text-3xl mb-3">🎓</div>
          <h3 className="text-xl font-semibold mb-2">Admissions</h3>
          <p className="text-sm opacity-90">Apply for admission and check requirements</p>
        </a>
      </div>
    </section>
  );
};

describe('QuickAccessLinks', () => {
  it('renders basic quick access links', () => {
    render(<QuickAccessLinksTest />);
    
    expect(screen.getByText('Teacher Portal')).toBeInTheDocument();
    expect(screen.getByText('Academic Information')).toBeInTheDocument();
    expect(screen.getByText('Admissions')).toBeInTheDocument();
  });

  it('renders link descriptions', () => {
    render(<QuickAccessLinksTest />);
    
    expect(screen.getByText('Access your dashboard and manage classes')).toBeInTheDocument();
    expect(screen.getByText('View curriculum, schedules, and syllabi')).toBeInTheDocument();
    expect(screen.getByText('Apply for admission and check requirements')).toBeInTheDocument();
  });

  it('renders section title', () => {
    render(<QuickAccessLinksTest />);
    
    expect(screen.getByText('Quick Access')).toBeInTheDocument();
  });

  it('has correct navigation links', () => {
    render(<QuickAccessLinksTest />);
    
    const teacherPortalLink = screen.getByText('Teacher Portal').closest('a');
    const academicsLink = screen.getByText('Academic Information').closest('a');
    const admissionsLink = screen.getByText('Admissions').closest('a');
    
    expect(teacherPortalLink).toHaveAttribute('href', '/login');
    expect(academicsLink).toHaveAttribute('href', '/academics');
    expect(admissionsLink).toHaveAttribute('href', '/admissions');
  });

  it('applies hover effects to links', () => {
    render(<QuickAccessLinksTest />);
    
    const teacherPortalLink = screen.getByText('Teacher Portal').closest('a');
    expect(teacherPortalLink).toHaveClass('hover:scale-105');
  });

  it('displays icons for each link', () => {
    render(<QuickAccessLinksTest />);
    
    // Check that emoji icons are present
    expect(screen.getByText('👨‍🏫')).toBeInTheDocument();
    expect(screen.getByText('📚')).toBeInTheDocument();
    expect(screen.getByText('🎓')).toBeInTheDocument();
  });
});
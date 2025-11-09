import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

interface HeaderProps {
  isPublic?: boolean;
}

const Header: React.FC<HeaderProps> = ({ isPublic = true }) => {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
  };

  return (
    <header className="bg-blue-600 text-white shadow-lg">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="text-2xl font-bold">
            School Management System
          </Link>
          
          {isPublic ? (
            <nav className="hidden md:flex space-x-6">
              <Link to="/" className="hover:text-blue-200 transition-colors">
                Home
              </Link>
              <Link to="/about" className="hover:text-blue-200 transition-colors">
                About
              </Link>
              <Link to="/academics" className="hover:text-blue-200 transition-colors">
                Academics
              </Link>
              <Link to="/admissions" className="hover:text-blue-200 transition-colors">
                Admissions
              </Link>
              <Link to="/events" className="hover:text-blue-200 transition-colors">
                Events
              </Link>
              <Link to="/login" className="bg-blue-700 px-4 py-2 rounded hover:bg-blue-800 transition-colors">
                Login
              </Link>
            </nav>
          ) : (
            <nav className="hidden md:flex space-x-6 items-center">
              <Link to="/admin/dashboard" className="hover:text-blue-200 transition-colors">
                Dashboard
              </Link>
              <Link to="/admin/classes" className="hover:text-blue-200 transition-colors">
                Classes
              </Link>
              <Link to="/admin/assignments" className="hover:text-blue-200 transition-colors">
                Assignments
              </Link>
              <div className="flex items-center space-x-4">
                <span className="text-sm">
                  Welcome, {user?.name}
                </span>
                <button 
                  onClick={handleLogout}
                  className="bg-red-600 px-4 py-2 rounded hover:bg-red-700 transition-colors"
                >
                  Logout
                </button>
              </div>
            </nav>
          )}
          
          {/* Mobile menu button */}
          <button className="md:hidden">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
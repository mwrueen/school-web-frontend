import React, { useState, useEffect } from 'react';
import { AdmissionsData } from '../types';
import { admissionsService } from '../services/admissionsService';
import AdmissionProcessGuide from '../components/admissions/AdmissionProcessGuide';
import DeadlinesSchedules from '../components/admissions/DeadlinesSchedules';
import FeeStructure from '../components/admissions/FeeStructure';
import FormDownload from '../components/admissions/FormDownload';
import FAQ from '../components/admissions/FAQ';

const AdmissionsPage: React.FC = () => {
  const [admissionsData, setAdmissionsData] = useState<AdmissionsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<string>('process');

  useEffect(() => {
    const fetchAdmissionsData = async () => {
      try {
        setIsLoading(true);
        const data = await admissionsService.getAdmissionsData();
        setAdmissionsData(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load admissions data');
        console.error('Error fetching admissions data:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAdmissionsData();
  }, []);

  const sections = [
    { id: 'process', label: 'Admission Process', icon: '📋' },
    { id: 'dates', label: 'Dates & Schedules', icon: '📅' },
    { id: 'fees', label: 'Fee Structure', icon: '💰' },
    { id: 'forms', label: 'Forms & Documents', icon: '📄' },
    { id: 'faq', label: 'FAQ', icon: '❓' }
  ];

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <div className="text-red-500 mb-4">
              <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-red-800 mb-2">Unable to Load Admissions Information</h2>
            <p className="text-red-600 mb-4">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="bg-red-600 text-white px-6 py-2 rounded-md hover:bg-red-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-800 mb-4">Admissions</h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Welcome to our admissions portal. Find all the information you need about joining our school community.
            </p>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Navigation */}
          <div className="mb-8">
            <nav className="flex flex-wrap justify-center gap-2 bg-white p-2 rounded-lg shadow-sm">
              {sections.map(section => (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeSection === section.id
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
                  }`}
                >
                  <span>{section.icon}</span>
                  <span>{section.label}</span>
                </button>
              ))}
            </nav>
          </div>

          {/* Content Sections */}
          <div className="space-y-8">
            {activeSection === 'process' && (
              <section>
                <h2 className="text-2xl font-semibold mb-6 text-gray-800">Admission Process</h2>
                <AdmissionProcessGuide 
                  steps={admissionsData?.admission_process || []} 
                  isLoading={isLoading}
                />
              </section>
            )}

            {activeSection === 'dates' && (
              <section>
                <h2 className="text-2xl font-semibold mb-6 text-gray-800">Important Dates & Schedules</h2>
                <DeadlinesSchedules 
                  deadlines={admissionsData?.deadlines || []}
                  schedules={admissionsData?.schedules || []}
                  availableGrades={admissionsData?.available_grades || []}
                  isLoading={isLoading}
                />
              </section>
            )}

            {activeSection === 'fees' && (
              <section>
                <h2 className="text-2xl font-semibold mb-6 text-gray-800">Fee Structure</h2>
                <FeeStructure 
                  feeStructure={admissionsData?.fee_structure || []}
                  availableGrades={admissionsData?.available_grades || []}
                  isLoading={isLoading}
                />
              </section>
            )}

            {activeSection === 'forms' && (
              <section>
                <h2 className="text-2xl font-semibold mb-6 text-gray-800">Forms & Documents</h2>
                <FormDownload 
                  forms={admissionsData?.forms || []}
                  availableGrades={admissionsData?.available_grades || []}
                  isLoading={isLoading}
                />
              </section>
            )}

            {activeSection === 'faq' && (
              <section>
                <h2 className="text-2xl font-semibold mb-6 text-gray-800">Frequently Asked Questions</h2>
                <FAQ 
                  faqs={admissionsData?.faqs || []}
                  isLoading={isLoading}
                />
              </section>
            )}
          </div>

          {/* Contact Information */}
          <div className="mt-12 bg-blue-600 text-white rounded-lg p-8">
            <div className="text-center">
              <h3 className="text-2xl font-semibold mb-4">Need Help with Your Application?</h3>
              <p className="text-blue-100 mb-6 max-w-2xl mx-auto">
                Our admissions team is here to help you through every step of the process. 
                Don't hesitate to reach out with any questions.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <a
                  href="mailto:admissions@school.edu"
                  className="bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-colors flex items-center justify-center space-x-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  <span>Email Us</span>
                </a>
                <a
                  href="tel:+1234567890"
                  className="bg-transparent border-2 border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors flex items-center justify-center space-x-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  <span>Call Us</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdmissionsPage;
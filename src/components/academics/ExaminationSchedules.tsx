import React, { useState, useEffect } from 'react';
import { ExaminationData, ExaminationSchedule } from '../../types';
import { academicsService } from '../../services/academicsService';

interface ExaminationSchedulesProps {
  academicYear?: string;
  showUpcoming?: boolean;
}

const ExaminationSchedules: React.FC<ExaminationSchedulesProps> = ({ 
  academicYear, 
  showUpcoming = false 
}) => {
  const [examinationData, setExaminationData] = useState<ExaminationData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'schedules' | 'policies'>('schedules');

  useEffect(() => {
    const fetchExaminations = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await academicsService.getExaminations(academicYear, showUpcoming);
        setExaminationData(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load examination data');
      } finally {
        setLoading(false);
      }
    };

    fetchExaminations();
  }, [academicYear, showUpcoming]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const isUpcoming = (dateString: string) => {
    return new Date(dateString) > new Date();
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2 text-gray-600">Loading examination data...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-red-800">Error loading examination data</h3>
            <p className="mt-1 text-sm text-red-700">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!examinationData) {
    return null;
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      {/* Tab Navigation */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex">
          <button
            onClick={() => setActiveTab('schedules')}
            className={`py-4 px-6 text-sm font-medium border-b-2 ${
              activeTab === 'schedules'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Examination Schedules
          </button>
          <button
            onClick={() => setActiveTab('policies')}
            className={`py-4 px-6 text-sm font-medium border-b-2 ${
              activeTab === 'policies'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Policies & Guidelines
          </button>
        </nav>
      </div>

      <div className="p-6">
        {activeTab === 'schedules' && (
          <div>
            {examinationData.schedules.length === 0 ? (
              <div className="text-center py-8">
                <div className="text-gray-500">
                  <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3a4 4 0 118 0v4m-4 8a4 4 0 11-8 0v-1a4 4 0 014-4h4a4 4 0 014 4v1a4 4 0 11-8 0z" />
                  </svg>
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No examinations scheduled</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    {showUpcoming ? 'No upcoming examinations found' : 'No examination schedules available'}
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {examinationData.schedules.map((exam: ExaminationSchedule) => (
                  <div
                    key={exam.id}
                    className={`border rounded-lg p-4 ${
                      isUpcoming(exam.event_date)
                        ? 'border-blue-200 bg-blue-50'
                        : 'border-gray-200 bg-gray-50'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="text-lg font-medium text-gray-900">{exam.title}</h4>
                        <p className="text-sm text-gray-600 mt-1">{exam.description}</p>
                        
                        <div className="mt-3 flex flex-wrap gap-4 text-sm text-gray-600">
                          <div className="flex items-center">
                            <svg className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3a4 4 0 118 0v4m-4 8a4 4 0 11-8 0v-1a4 4 0 014-4h4a4 4 0 014 4v1a4 4 0 11-8 0z" />
                            </svg>
                            {formatDate(exam.event_date)}
                          </div>
                          
                          <div className="flex items-center">
                            <svg className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            {formatTime(exam.event_date)}
                          </div>
                          
                          {exam.location && (
                            <div className="flex items-center">
                              <svg className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                              </svg>
                              {exam.location}
                            </div>
                          )}
                        </div>
                      </div>
                      
                      {isUpcoming(exam.event_date) && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          Upcoming
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'policies' && (
          <div className="space-y-6">
            {/* General Policies */}
            <div>
              <h4 className="text-lg font-medium text-gray-900 mb-3">General Policies</h4>
              <ul className="space-y-2">
                {examinationData.policies.general_policies.map((policy, index) => (
                  <li key={index} className="flex items-start">
                    <svg className="h-5 w-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span className="text-gray-700">{policy}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Grading System */}
            <div>
              <h4 className="text-lg font-medium text-gray-900 mb-3">Grading System</h4>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {Object.entries(examinationData.policies.grading_system).map(([grade, range]) => (
                    <div key={grade} className="text-center">
                      <div className="text-lg font-semibold text-gray-900">{grade}</div>
                      <div className="text-sm text-gray-600">{range}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Examination Types */}
            <div>
              <h4 className="text-lg font-medium text-gray-900 mb-3">Examination Types</h4>
              <div className="space-y-3">
                {Object.entries(examinationData.policies.examination_types).map(([type, description]) => (
                  <div key={type} className="border-l-4 border-blue-400 pl-4">
                    <h5 className="font-medium text-gray-900">{type}</h5>
                    <p className="text-sm text-gray-600">{description}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Important Dates */}
            <div>
              <h4 className="text-lg font-medium text-gray-900 mb-3">Important Information</h4>
              <ul className="space-y-2">
                {examinationData.policies.important_dates.map((item, index) => (
                  <li key={index} className="flex items-start">
                    <svg className="h-5 w-5 text-yellow-500 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    <span className="text-gray-700">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ExaminationSchedules;
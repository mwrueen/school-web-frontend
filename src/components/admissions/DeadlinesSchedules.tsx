import React, { useState } from 'react';
import { AdmissionDeadline, AdmissionSchedule } from '../../types';

interface DeadlinesSchedulesProps {
  deadlines: AdmissionDeadline[];
  schedules: AdmissionSchedule[];
  availableGrades: string[];
  isLoading?: boolean;
}

const DeadlinesSchedules: React.FC<DeadlinesSchedulesProps> = ({ 
  deadlines, 
  schedules, 
  availableGrades,
  isLoading = false 
}) => {
  const [selectedGrade, setSelectedGrade] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<'deadlines' | 'schedules'>('deadlines');

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (timeString: string) => {
    return new Date(`2000-01-01T${timeString}`).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const isDeadlinePassed = (deadlineDate: string) => {
    return new Date(deadlineDate) < new Date();
  };

  const filteredDeadlines = deadlines.filter(deadline => 
    selectedGrade === 'all' || deadline.grade_levels.includes(selectedGrade)
  );

  const filteredSchedules = schedules.filter(schedule => 
    selectedGrade === 'all' || schedule.grade_levels.includes(selectedGrade)
  );

  if (isLoading) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded mb-4"></div>
          <div className="flex space-x-4 mb-6">
            <div className="h-10 bg-gray-200 rounded w-24"></div>
            <div className="h-10 bg-gray-200 rounded w-24"></div>
          </div>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 bg-gray-100 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-xl font-semibold mb-6 text-gray-800">
        Important Dates & Schedules
      </h3>
      
      {/* Grade Filter */}
      <div className="mb-6">
        <label htmlFor="grade-filter" className="block text-sm font-medium text-gray-700 mb-2">
          Filter by Grade Level:
        </label>
        <select
          id="grade-filter"
          value={selectedGrade}
          onChange={(e) => setSelectedGrade(e.target.value)}
          className="border border-gray-300 rounded-md px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="all">All Grades</option>
          {availableGrades.map(grade => (
            <option key={grade} value={grade}>{grade}</option>
          ))}
        </select>
      </div>

      {/* Tab Navigation */}
      <div className="flex space-x-1 mb-6 bg-gray-100 p-1 rounded-lg">
        <button
          onClick={() => setActiveTab('deadlines')}
          className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'deadlines'
              ? 'bg-white text-blue-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          Deadlines ({filteredDeadlines.length})
        </button>
        <button
          onClick={() => setActiveTab('schedules')}
          className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'schedules'
              ? 'bg-white text-blue-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          Schedules ({filteredSchedules.length})
        </button>
      </div>

      {/* Deadlines Tab */}
      {activeTab === 'deadlines' && (
        <div className="space-y-4">
          {filteredDeadlines.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              No deadlines found for the selected grade level.
            </p>
          ) : (
            filteredDeadlines.map(deadline => (
              <div 
                key={deadline.id}
                className={`border rounded-lg p-4 ${
                  deadline.is_important 
                    ? 'border-red-200 bg-red-50' 
                    : 'border-gray-200 bg-gray-50'
                } ${
                  isDeadlinePassed(deadline.deadline_date) 
                    ? 'opacity-60' 
                    : ''
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <h4 className={`font-semibold ${
                        deadline.is_important ? 'text-red-800' : 'text-gray-800'
                      }`}>
                        {deadline.title}
                      </h4>
                      {deadline.is_important && (
                        <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full">
                          Important
                        </span>
                      )}
                      {isDeadlinePassed(deadline.deadline_date) && (
                        <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-full">
                          Passed
                        </span>
                      )}
                    </div>
                    <p className="text-gray-600 mb-2">{deadline.description}</p>
                    <div className="flex items-center space-x-4 text-sm">
                      <span className={`font-medium ${
                        isDeadlinePassed(deadline.deadline_date) 
                          ? 'text-gray-500' 
                          : deadline.is_important 
                            ? 'text-red-600' 
                            : 'text-blue-600'
                      }`}>
                        {formatDate(deadline.deadline_date)}
                      </span>
                      <span className="text-gray-500">
                        Grades: {deadline.grade_levels.join(', ')}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Schedules Tab */}
      {activeTab === 'schedules' && (
        <div className="space-y-4">
          {filteredSchedules.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              No scheduled events found for the selected grade level.
            </p>
          ) : (
            filteredSchedules.map(schedule => (
              <div 
                key={schedule.id}
                className={`border rounded-lg p-4 ${
                  schedule.is_mandatory 
                    ? 'border-orange-200 bg-orange-50' 
                    : 'border-gray-200 bg-gray-50'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <h4 className="font-semibold text-gray-800">
                        {schedule.event_title}
                      </h4>
                      {schedule.is_mandatory && (
                        <span className="bg-orange-100 text-orange-800 text-xs px-2 py-1 rounded-full">
                          Mandatory
                        </span>
                      )}
                    </div>
                    <p className="text-gray-600 mb-3">{schedule.description}</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div className="flex items-center space-x-2">
                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <span className="text-gray-700">
                          {formatDate(schedule.event_date)}
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span className="text-gray-700">
                          {formatTime(schedule.start_time)} - {formatTime(schedule.end_time)}
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        <span className="text-gray-700">{schedule.location}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
                        <span className="text-gray-700">
                          Grades: {schedule.grade_levels.join(', ')}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default DeadlinesSchedules;
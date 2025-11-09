import React, { useState, useEffect } from 'react';
import { CalendarData, CalendarMonth, CalendarEvent } from '../../types';
import { academicsService } from '../../services/academicsService';

interface AcademicCalendarProps {
  year?: number;
  month?: number;
  academicYear?: string;
}

const AcademicCalendar: React.FC<AcademicCalendarProps> = ({ 
  year, 
  month, 
  academicYear 
}) => {
  const [calendarData, setCalendarData] = useState<CalendarData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<CalendarMonth | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');

  useEffect(() => {
    const fetchCalendar = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await academicsService.getCalendar(year, month, academicYear);
        setCalendarData(data);
        
        // Auto-select first month if available
        if (data.calendar.length > 0 && !selectedMonth) {
          setSelectedMonth(data.calendar[0]);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load calendar data');
      } finally {
        setLoading(false);
      }
    };

    fetchCalendar();
  }, [year, month, academicYear]);

  const formatEventDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  const formatEventTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const isToday = (dateString: string) => {
    const eventDate = new Date(dateString);
    const today = new Date();
    return eventDate.toDateString() === today.toDateString();
  };

  const isUpcoming = (dateString: string) => {
    return new Date(dateString) > new Date();
  };

  const getEventTypeColor = (type: string) => {
    switch (type) {
      case 'academic':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'cultural':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'sports':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2 text-gray-600">Loading calendar...</span>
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
            <h3 className="text-sm font-medium text-red-800">Error loading calendar</h3>
            <p className="mt-1 text-sm text-red-700">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!calendarData || calendarData.calendar.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="text-gray-500">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3a4 4 0 118 0v4m-4 8a4 4 0 11-8 0v-1a4 4 0 014-4h4a4 4 0 014 4v1a4 4 0 11-8 0z" />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">No events scheduled</h3>
          <p className="mt-1 text-sm text-gray-500">No academic events found for the selected period</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">
            Academic Calendar
            <span className="ml-2 text-sm font-normal text-gray-600">
              ({calendarData.total_events} events)
            </span>
          </h3>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-1 text-sm rounded-md ${
                viewMode === 'list'
                  ? 'bg-blue-100 text-blue-700'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              List View
            </button>
            <button
              onClick={() => setViewMode('calendar')}
              className={`px-3 py-1 text-sm rounded-md ${
                viewMode === 'calendar'
                  ? 'bg-blue-100 text-blue-700'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Month View
            </button>
          </div>
        </div>
      </div>

      <div className="p-6">
        {viewMode === 'list' ? (
          <div className="space-y-6">
            {calendarData.calendar.map((monthData: CalendarMonth) => (
              <div key={`${monthData.year}-${monthData.month}`}>
                <h4 className="text-md font-medium text-gray-900 mb-4">
                  {monthData.month_name} {monthData.year}
                  <span className="ml-2 text-sm font-normal text-gray-600">
                    ({monthData.events.length} events)
                  </span>
                </h4>
                
                <div className="space-y-3">
                  {monthData.events.map((event: CalendarEvent) => (
                    <div
                      key={event.id}
                      className={`border rounded-lg p-4 ${
                        isToday(event.event_date)
                          ? 'border-yellow-300 bg-yellow-50'
                          : isUpcoming(event.event_date)
                          ? 'border-blue-200 bg-blue-50'
                          : 'border-gray-200 bg-gray-50'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <h5 className="font-medium text-gray-900">{event.title}</h5>
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${getEventTypeColor(event.type)}`}>
                              {event.type}
                            </span>
                          </div>
                          
                          <p className="text-sm text-gray-600 mt-1">{event.description}</p>
                          
                          <div className="mt-2 flex flex-wrap gap-4 text-sm text-gray-600">
                            <div className="flex items-center">
                              <svg className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3a4 4 0 118 0v4m-4 8a4 4 0 11-8 0v-1a4 4 0 014-4h4a4 4 0 014 4v1a4 4 0 11-8 0z" />
                              </svg>
                              {formatEventDate(event.event_date)} at {formatEventTime(event.event_date)}
                            </div>
                            
                            {event.location && (
                              <div className="flex items-center">
                                <svg className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                                {event.location}
                              </div>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex flex-col items-end space-y-1">
                          {isToday(event.event_date) && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                              Today
                            </span>
                          )}
                          {isUpcoming(event.event_date) && !isToday(event.event_date) && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                              Upcoming
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div>
            {/* Month selector for calendar view */}
            <div className="mb-6">
              <select
                value={selectedMonth ? `${selectedMonth.year}-${selectedMonth.month}` : ''}
                onChange={(e) => {
                  const [year, month] = e.target.value.split('-').map(Number);
                  const monthData = calendarData.calendar.find(
                    m => m.year === year && m.month === month
                  );
                  setSelectedMonth(monthData || null);
                }}
                className="block w-full max-w-xs px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                {calendarData.calendar.map((monthData) => (
                  <option
                    key={`${monthData.year}-${monthData.month}`}
                    value={`${monthData.year}-${monthData.month}`}
                  >
                    {monthData.month_name} {monthData.year} ({monthData.events.length} events)
                  </option>
                ))}
              </select>
            </div>

            {/* Calendar month view */}
            {selectedMonth && (
              <div>
                <h4 className="text-lg font-medium text-gray-900 mb-4">
                  {selectedMonth.month_name} {selectedMonth.year}
                </h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {selectedMonth.events.map((event: CalendarEvent) => (
                    <div
                      key={event.id}
                      className={`border rounded-lg p-4 ${
                        isToday(event.event_date)
                          ? 'border-yellow-300 bg-yellow-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <span className="text-lg font-semibold text-gray-900">
                          {formatEventDate(event.event_date)}
                        </span>
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${getEventTypeColor(event.type)}`}>
                          {event.type}
                        </span>
                      </div>
                      
                      <h5 className="font-medium text-gray-900 mb-1">{event.title}</h5>
                      <p className="text-sm text-gray-600 mb-2">{event.description}</p>
                      
                      <div className="text-xs text-gray-500">
                        {formatEventTime(event.event_date)}
                        {event.location && ` • ${event.location}`}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AcademicCalendar;
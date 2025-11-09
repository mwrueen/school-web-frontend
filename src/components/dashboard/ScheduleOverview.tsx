import React from 'react';
import { ScheduleItem } from '../../types';

interface ScheduleOverviewProps {
  schedule: ScheduleItem[];
}

const ScheduleOverview: React.FC<ScheduleOverviewProps> = ({ schedule }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'upcoming':
        return 'bg-blue-50 border-l-blue-500 text-blue-700';
      case 'ongoing':
        return 'bg-green-50 border-l-green-500 text-green-700';
      case 'completed':
        return 'bg-gray-50 border-l-gray-500 text-gray-700';
      default:
        return 'bg-gray-50 border-l-gray-500 text-gray-700';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'upcoming':
        return '⏰';
      case 'ongoing':
        return '▶️';
      case 'completed':
        return '✅';
      default:
        return '📅';
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-800">Today's Schedule</h2>
        <span className="text-sm text-gray-500">{new Date().toLocaleDateString()}</span>
      </div>
      
      {schedule.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <span className="text-4xl mb-2 block">📅</span>
          <p>No classes scheduled for today</p>
        </div>
      ) : (
        <div className="space-y-3">
          {schedule.map((item) => (
            <div
              key={item.id}
              className={`p-4 rounded-lg border-l-4 ${getStatusColor(item.status)}`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <span className="text-lg">{getStatusIcon(item.status)}</span>
                  <div>
                    <h3 className="font-semibold">{item.subject}</h3>
                    <p className="text-sm opacity-75">{item.class_name}</p>
                    {item.room && (
                      <p className="text-xs opacity-60">{item.room}</p>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-medium">{item.start_time} - {item.end_time}</p>
                  <p className="text-xs opacity-75 capitalize">{item.status}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      
      <div className="mt-4 pt-4 border-t border-gray-200">
        <button className="w-full text-center text-blue-600 hover:text-blue-800 font-medium text-sm transition-colors">
          View Full Schedule →
        </button>
      </div>
    </div>
  );
};

export default ScheduleOverview;
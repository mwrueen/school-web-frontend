import React from 'react';

interface StatsCardProps {
  title: string;
  value: number;
  color: 'blue' | 'green' | 'purple' | 'red' | 'orange';
  icon?: string;
}

const StatsCard: React.FC<StatsCardProps> = ({ title, value, color, icon }) => {
  const colorClasses = {
    blue: 'text-blue-600 bg-blue-50 border-blue-200',
    green: 'text-green-600 bg-green-50 border-green-200',
    purple: 'text-purple-600 bg-purple-50 border-purple-200',
    red: 'text-red-600 bg-red-50 border-red-200',
    orange: 'text-orange-600 bg-orange-50 border-orange-200'
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200 hover:shadow-lg transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-medium text-gray-600 mb-1">{title}</h3>
          <p className={`text-3xl font-bold ${colorClasses[color].split(' ')[0]}`}>
            {value.toLocaleString()}
          </p>
        </div>
        {icon && (
          <div className={`p-3 rounded-full ${colorClasses[color].split(' ').slice(1).join(' ')}`}>
            <span className="text-2xl">{icon}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default StatsCard;
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { QuickAction } from '../../types';

interface QuickActionsProps {
  actions: QuickAction[];
}

const QuickActions: React.FC<QuickActionsProps> = ({ actions }) => {
  const navigate = useNavigate();

  const getColorClasses = (color: string) => {
    switch (color) {
      case 'blue':
        return 'bg-blue-50 hover:bg-blue-100 border-blue-200 text-blue-700';
      case 'green':
        return 'bg-green-50 hover:bg-green-100 border-green-200 text-green-700';
      case 'purple':
        return 'bg-purple-50 hover:bg-purple-100 border-purple-200 text-purple-700';
      case 'orange':
        return 'bg-orange-50 hover:bg-orange-100 border-orange-200 text-orange-700';
      case 'red':
        return 'bg-red-50 hover:bg-red-100 border-red-200 text-red-700';
      default:
        return 'bg-gray-50 hover:bg-gray-100 border-gray-200 text-gray-700';
    }
  };

  const handleActionClick = (action: QuickAction) => {
    if (action.action.startsWith('/')) {
      navigate(action.action);
    } else {
      // Handle other types of actions (e.g., external links, functions)
      console.log('Action clicked:', action.action);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-xl font-semibold text-gray-800 mb-4">Quick Actions</h2>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {actions.map((action) => (
          <button
            key={action.id}
            onClick={() => handleActionClick(action)}
            className={`p-4 rounded-lg border-2 transition-all duration-200 text-left ${getColorClasses(action.color)}`}
          >
            <div className="flex items-center space-x-3">
              <span className="text-2xl">{action.icon}</span>
              <div>
                <h3 className="font-semibold">{action.title}</h3>
                <p className="text-sm opacity-75 mt-1">{action.description}</p>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default QuickActions;
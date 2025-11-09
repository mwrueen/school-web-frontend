import React from 'react';
import { Announcement } from '../../types';

interface AnnouncementCardProps {
  announcement: Announcement;
}

const AnnouncementCard: React.FC<AnnouncementCardProps> = ({ announcement }) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'news':
        return 'bg-blue-100 text-blue-800';
      case 'notice':
        return 'bg-yellow-100 text-yellow-800';
      case 'result':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow">
      <div className="flex items-center justify-between mb-3">
        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getTypeColor(announcement.type)}`}>
          {announcement.type.charAt(0).toUpperCase() + announcement.type.slice(1)}
        </span>
        <span className="text-sm text-gray-500">
          {formatDate(announcement.published_at)}
        </span>
      </div>
      <h3 className="text-xl font-semibold mb-3 text-gray-900">
        {announcement.title}
      </h3>
      <p className="text-gray-600 leading-relaxed">
        {announcement.content.length > 150 
          ? `${announcement.content.substring(0, 150)}...` 
          : announcement.content
        }
      </p>
    </div>
  );
};

export default AnnouncementCard;
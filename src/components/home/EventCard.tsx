import React from 'react';
import { Event } from '../../types';

interface EventCardProps {
  event: Event;
}

const EventCard: React.FC<EventCardProps> = ({ event }) => {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return {
      day: date.getDate(),
      month: date.toLocaleDateString('en-US', { month: 'short' }),
      fullDate: date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    };
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'academic':
        return 'bg-blue-100 text-blue-600';
      case 'cultural':
        return 'bg-purple-100 text-purple-600';
      case 'sports':
        return 'bg-green-100 text-green-600';
      default:
        return 'bg-gray-100 text-gray-600';
    }
  };

  const { day, month } = formatDate(event.event_date);

  return (
    <div className="text-center">
      <div className={`rounded-full w-16 h-16 flex flex-col items-center justify-center mx-auto mb-4 ${getTypeColor(event.type)}`}>
        <span className="text-lg font-bold">{day}</span>
        <span className="text-xs">{month}</span>
      </div>
      <h3 className="font-semibold text-gray-900 mb-1">{event.title}</h3>
      <p className="text-gray-600 text-sm mb-1">{event.location}</p>
      <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(event.type)}`}>
        {event.type.charAt(0).toUpperCase() + event.type.slice(1)}
      </span>
    </div>
  );
};

export default EventCard;
import React from 'react';
import { Link } from 'react-router-dom';

interface QuickAccessLink {
  title: string;
  description: string;
  href: string;
  color: string;
  icon: string;
}

const QuickAccessLinks: React.FC = () => {
  const links: QuickAccessLink[] = [
    {
      title: 'Teacher Portal',
      description: 'Access your dashboard and manage classes',
      href: '/login',
      color: 'bg-green-500 hover:bg-green-600',
      icon: '👨‍🏫'
    },
    {
      title: 'Academic Information',
      description: 'View curriculum, schedules, and syllabi',
      href: '/academics',
      color: 'bg-blue-500 hover:bg-blue-600',
      icon: '📚'
    },
    {
      title: 'Admissions',
      description: 'Apply for admission and check requirements',
      href: '/admissions',
      color: 'bg-purple-500 hover:bg-purple-600',
      icon: '🎓'
    },
    {
      title: 'Events & Calendar',
      description: 'Stay updated with school events',
      href: '/events',
      color: 'bg-orange-500 hover:bg-orange-600',
      icon: '📅'
    },
    {
      title: 'About Us',
      description: 'Learn about our school and faculty',
      href: '/about',
      color: 'bg-indigo-500 hover:bg-indigo-600',
      icon: '🏫'
    },
    {
      title: 'Contact',
      description: 'Get in touch with us',
      href: '/contact',
      color: 'bg-red-500 hover:bg-red-600',
      icon: '📞'
    }
  ];

  return (
    <section className="mb-8">
      <h2 className="text-3xl font-bold text-center mb-6 text-gray-900">Quick Access</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {links.map((link, index) => (
          <Link
            key={index}
            to={link.href}
            className={`${link.color} text-white p-6 rounded-lg text-center transition-all duration-300 transform hover:scale-105 hover:shadow-lg`}
          >
            <div className="text-3xl mb-3">{link.icon}</div>
            <h3 className="text-xl font-semibold mb-2">{link.title}</h3>
            <p className="text-sm opacity-90">{link.description}</p>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default QuickAccessLinks;
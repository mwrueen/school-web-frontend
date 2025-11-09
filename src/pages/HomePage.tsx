import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import AnnouncementCard from '../components/home/AnnouncementCard';
import EventCard from '../components/home/EventCard';
import QuickAccessLinks from '../components/home/QuickAccessLinks';
import { homeService } from '../services/homeService';
import { HomePageData } from '../types';

const HomePage: React.FC = () => {
  const [homeData, setHomeData] = useState<HomePageData>({
    announcements: [],
    events: [],
    featured_achievements: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        setLoading(true);
        const data = await homeService.getHomePageData();
        setHomeData(data);
      } catch (err) {
        setError('Failed to load home page data');
        console.error('Error loading home data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <section className="bg-gradient-to-r from-blue-600 to-blue-800 text-white rounded-lg p-8 mb-8 shadow-lg">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-4">
              Welcome to Our School
            </h1>
            <p className="text-xl md:text-2xl mb-6 opacity-90">
              Providing quality education and nurturing young minds for a brighter future
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link 
                to="/admissions" 
                className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-all duration-300 transform hover:scale-105"
              >
                Apply Now
              </Link>
              <Link 
                to="/about" 
                className="border-2 border-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-all duration-300 transform hover:scale-105"
              >
                Learn More
              </Link>
            </div>
          </div>
        </section>

        {/* Quick Access Links */}
        <QuickAccessLinks />

        {/* Featured Achievements */}
        {homeData.featured_achievements && homeData.featured_achievements.length > 0 && (
          <section className="mb-8">
            <h2 className="text-3xl font-bold text-center mb-6 text-gray-900">Featured Achievements</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {homeData.featured_achievements.slice(0, 3).map((achievement) => (
                <AnnouncementCard key={achievement.id} announcement={achievement} />
              ))}
            </div>
          </section>
        )}

        {/* Latest News & Announcements */}
        <section className="mb-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-3xl font-bold text-gray-900">Latest News & Announcements</h2>
            <Link 
              to="/announcements" 
              className="text-blue-600 hover:text-blue-800 font-medium transition-colors"
            >
              View All →
            </Link>
          </div>
          
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white p-6 rounded-lg shadow-md animate-pulse">
                  <div className="h-4 bg-gray-200 rounded mb-4"></div>
                  <div className="h-6 bg-gray-200 rounded mb-3"></div>
                  <div className="h-20 bg-gray-200 rounded"></div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
              <p className="text-red-600">{error}</p>
            </div>
          ) : homeData.announcements && homeData.announcements.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {homeData.announcements.slice(0, 6).map((announcement) => (
                <AnnouncementCard key={announcement.id} announcement={announcement} />
              ))}
            </div>
          ) : (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
              <p className="text-gray-600">No announcements available at the moment.</p>
            </div>
          )}
        </section>

        {/* Upcoming Events */}
        <section>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-3xl font-bold text-gray-900">Upcoming Events</h2>
            <Link 
              to="/events" 
              className="text-blue-600 hover:text-blue-800 font-medium transition-colors"
            >
              View Calendar →
            </Link>
          </div>
          
          {loading ? (
            <div className="bg-white p-6 rounded-lg shadow-md">
              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="text-center animate-pulse">
                    <div className="w-16 h-16 bg-gray-200 rounded-full mx-auto mb-4"></div>
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded"></div>
                  </div>
                ))}
              </div>
            </div>
          ) : homeData.events && homeData.events.length > 0 ? (
            <div className="bg-white p-6 rounded-lg shadow-md">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {homeData.events.slice(0, 4).map((event) => (
                  <EventCard key={event.id} event={event} />
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
              <p className="text-gray-600">No upcoming events scheduled.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default HomePage;
import React, { useState, useEffect } from 'react';
import { AboutPageData } from '../types';
import { aboutService } from '../services/aboutService';
import InstitutionalHistory from '../components/about/InstitutionalHistory';
import MissionVision from '../components/about/MissionVision';
import FacultyProfiles from '../components/about/FacultyProfiles';
import FacilitiesOverview from '../components/about/FacilitiesOverview';

const AboutPage: React.FC = () => {
  const [aboutData, setAboutData] = useState<AboutPageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAboutData = async () => {
      try {
        setLoading(true);
        const data = await aboutService.getAboutData();
        setAboutData(data);
      } catch (err) {
        console.error('Error fetching about data:', err);
        setError('Failed to load about information. Please try again later.');
        // Fallback to default data
        setAboutData({
          history: "Founded in 1950, our school has been serving the community for over 70 years. We have grown from a small local school to a comprehensive educational institution with modern facilities and dedicated faculty.",
          mission: "To provide quality education that nurtures young minds, develops character, and prepares students for success in an ever-changing world.",
          vision: "To be a leading educational institution that inspires excellence, innovation, and lifelong learning in our students.",
          values: [
            "Excellence in Education",
            "Character Development",
            "Innovation and Creativity",
            "Community Service",
            "Lifelong Learning",
            "Respect and Integrity"
          ],
          faculty: [],
          facilities: []
        });
      } finally {
        setLoading(false);
      }
    };

    fetchAboutData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-8">
          <div className="flex justify-center items-center min-h-96">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!aboutData) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center py-12">
            <h1 className="text-2xl font-bold text-gray-800 mb-4">Unable to Load About Information</h1>
            <p className="text-gray-600 mb-4">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">About Our School</h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Discover our rich history, dedicated faculty, and world-class facilities that make our school a premier educational institution.
          </p>
        </div>

        {/* Error Banner */}
        {error && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-8">
            <div className="flex items-center">
              <svg className="w-5 h-5 text-yellow-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
              <p className="text-yellow-800 text-sm">
                Some information may not be up to date. We're showing default content while we resolve the issue.
              </p>
            </div>
          </div>
        )}

        <div className="max-w-6xl mx-auto space-y-12">
          {/* Mission, Vision, Values */}
          <MissionVision 
            mission={aboutData.mission}
            vision={aboutData.vision}
            values={aboutData.values}
          />

          {/* Institutional History */}
          <InstitutionalHistory history={aboutData.history} />

          {/* Faculty Profiles */}
          <FacultyProfiles faculty={aboutData.faculty} />

          {/* Facilities Overview */}
          <FacilitiesOverview facilities={aboutData.facilities} />
        </div>
      </div>
    </div>
  );
};

export default AboutPage;
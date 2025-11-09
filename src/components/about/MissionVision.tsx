import React from 'react';

interface MissionVisionProps {
  mission: string;
  vision: string;
  values: string[];
}

const MissionVision: React.FC<MissionVisionProps> = ({ mission, vision, values }) => {
  return (
    <section className="mb-12">
      <div className="grid md:grid-cols-2 gap-8 mb-8">
        <div className="bg-blue-50 rounded-lg shadow-md p-8">
          <h2 className="text-2xl font-bold text-blue-800 mb-4 flex items-center">
            <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            Our Mission
          </h2>
          <p className="text-gray-700 leading-relaxed">
            {mission}
          </p>
        </div>

        <div className="bg-green-50 rounded-lg shadow-md p-8">
          <h2 className="text-2xl font-bold text-green-800 mb-4 flex items-center">
            <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            Our Vision
          </h2>
          <p className="text-gray-700 leading-relaxed">
            {vision}
          </p>
        </div>
      </div>

      {values.length > 0 && (
        <div className="bg-purple-50 rounded-lg shadow-md p-8">
          <h2 className="text-2xl font-bold text-purple-800 mb-6 flex items-center">
            <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
            Our Values
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {values.map((value, index) => (
              <div key={index} className="bg-white rounded-lg p-4 shadow-sm">
                <p className="text-gray-700 font-medium">{value}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};

export default MissionVision;
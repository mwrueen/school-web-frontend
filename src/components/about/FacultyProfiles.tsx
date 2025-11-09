import React from 'react';
import { FacultyMember } from '../../types';

interface FacultyProfilesProps {
  faculty: FacultyMember[];
}

const FacultyProfiles: React.FC<FacultyProfilesProps> = ({ faculty }) => {
  const getDepartmentColor = (department: string) => {
    const colors = {
      'Mathematics': 'bg-blue-100 text-blue-800',
      'Science': 'bg-green-100 text-green-800',
      'English': 'bg-purple-100 text-purple-800',
      'History': 'bg-yellow-100 text-yellow-800',
      'Physical Education': 'bg-red-100 text-red-800',
      'Arts': 'bg-pink-100 text-pink-800',
      'Administration': 'bg-gray-100 text-gray-800',
    };
    return colors[department as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  return (
    <section className="mb-12">
      <div className="bg-white rounded-lg shadow-md p-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-8 text-center">Our Faculty</h2>
        
        {faculty.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500">Faculty information will be available soon.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {faculty.map((member) => (
              <div key={member.id} className="bg-gray-50 rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow">
                <div className="text-center mb-4">
                  {member.image ? (
                    <img
                      src={member.image}
                      alt={member.name}
                      className="w-24 h-24 rounded-full mx-auto mb-4 object-cover"
                    />
                  ) : (
                    <div className="w-24 h-24 rounded-full mx-auto mb-4 bg-gray-300 flex items-center justify-center">
                      <svg className="w-12 h-12 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    </div>
                  )}
                  
                  <h3 className="text-xl font-semibold text-gray-800 mb-1">{member.name}</h3>
                  <p className="text-gray-600 font-medium mb-2">{member.position}</p>
                  <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getDepartmentColor(member.department)}`}>
                    {member.department}
                  </span>
                </div>

                <div className="space-y-3">
                  <p className="text-gray-700 text-sm leading-relaxed">{member.bio}</p>
                  
                  {member.qualifications.length > 0 && (
                    <div>
                      <h4 className="text-sm font-semibold text-gray-800 mb-1">Qualifications:</h4>
                      <ul className="text-sm text-gray-600 space-y-1">
                        {member.qualifications.map((qualification, index) => (
                          <li key={index} className="flex items-start">
                            <span className="text-blue-500 mr-2">•</span>
                            {qualification}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="pt-3 border-t border-gray-200">
                    <div className="flex flex-col space-y-2">
                      <a
                        href={`mailto:${member.email}`}
                        className="flex items-center text-sm text-blue-600 hover:text-blue-800"
                      >
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                        {member.email}
                      </a>
                      
                      {member.phone && (
                        <a
                          href={`tel:${member.phone}`}
                          className="flex items-center text-sm text-green-600 hover:text-green-800"
                        >
                          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                          </svg>
                          {member.phone}
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default FacultyProfiles;
import React, { useState, useEffect } from 'react';
import CurriculumDisplay from '../components/academics/CurriculumDisplay';
import ExaminationSchedules from '../components/academics/ExaminationSchedules';
import AcademicCalendar from '../components/academics/AcademicCalendar';
import SyllabusDownload from '../components/academics/SyllabusDownload';
import { academicsService } from '../services/academicsService';

const AcademicsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'curriculum' | 'examinations' | 'calendar' | 'syllabus'>('curriculum');
  const [gradeLevels, setGradeLevels] = useState<string[]>([]);
  const [academicYears, setAcademicYears] = useState<string[]>([]);
  const [selectedGrade, setSelectedGrade] = useState<string>('');
  const [selectedAcademicYear, setSelectedAcademicYear] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFilterOptions = async () => {
      try {
        setLoading(true);
        const [gradesResponse, yearsResponse] = await Promise.all([
          academicsService.getGradeLevels(),
          academicsService.getAcademicYears()
        ]);
        
        setGradeLevels(gradesResponse);
        setAcademicYears(yearsResponse);
        
        // Set default selections
        if (gradesResponse.length > 0) {
          setSelectedGrade(gradesResponse[0]);
        }
        if (yearsResponse.length > 0) {
          setSelectedAcademicYear(yearsResponse[yearsResponse.length - 1]); // Latest year
        }
      } catch (error) {
        console.error('Failed to fetch filter options:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchFilterOptions();
  }, []);

  const tabs = [
    { id: 'curriculum', label: 'Curriculum', icon: '📚' },
    { id: 'examinations', label: 'Examinations', icon: '📝' },
    { id: 'calendar', label: 'Calendar', icon: '📅' },
    { id: 'syllabus', label: 'Syllabus', icon: '📄' },
  ] as const;

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <span className="ml-3 text-lg text-gray-600">Loading academics...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Academics</h1>
        <p className="text-lg text-gray-600 max-w-3xl mx-auto">
          Explore our comprehensive academic programs, examination schedules, and educational resources
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
        <div className="flex flex-wrap gap-6">
          <div>
            <label htmlFor="grade-select" className="block text-sm font-medium text-gray-700 mb-2">
              Grade Level
            </label>
            <select
              id="grade-select"
              value={selectedGrade}
              onChange={(e) => setSelectedGrade(e.target.value)}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">All Grades</option>
              {gradeLevels.map((grade) => (
                <option key={grade} value={grade}>
                  Grade {grade}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="year-select" className="block text-sm font-medium text-gray-700 mb-2">
              Academic Year
            </label>
            <select
              id="year-select"
              value={selectedAcademicYear}
              onChange={(e) => setSelectedAcademicYear(e.target.value)}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">All Years</option>
              {academicYears.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-8">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-6 text-sm font-medium border-b-2 flex items-center space-x-2 ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'curriculum' && (
            <CurriculumDisplay
              selectedGrade={selectedGrade || undefined}
              academicYear={selectedAcademicYear || undefined}
            />
          )}

          {activeTab === 'examinations' && (
            <ExaminationSchedules
              academicYear={selectedAcademicYear || undefined}
              showUpcoming={true}
            />
          )}

          {activeTab === 'calendar' && (
            <AcademicCalendar
              academicYear={selectedAcademicYear || undefined}
            />
          )}

          {activeTab === 'syllabus' && (
            <SyllabusDownload
              selectedGrade={selectedGrade || undefined}
              academicYear={selectedAcademicYear || undefined}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default AcademicsPage;
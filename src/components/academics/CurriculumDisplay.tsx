import React, { useState, useEffect } from 'react';
import { Subject, CurriculumData } from '../../types';
import { academicsService } from '../../services/academicsService';

interface CurriculumDisplayProps {
  selectedGrade?: string;
  academicYear?: string;
}

const CurriculumDisplay: React.FC<CurriculumDisplayProps> = ({ 
  selectedGrade, 
  academicYear 
}) => {
  const [curriculumData, setCurriculumData] = useState<CurriculumData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedGrades, setExpandedGrades] = useState<Set<string>>(new Set());

  useEffect(() => {
    const fetchCurriculum = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await academicsService.getCurriculum(selectedGrade, academicYear);
        setCurriculumData(data);
        
        // Auto-expand selected grade or first grade if none selected
        if (selectedGrade) {
          setExpandedGrades(new Set([selectedGrade]));
        } else if (data.available_grades.length > 0) {
          setExpandedGrades(new Set([data.available_grades[0]]));
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load curriculum');
      } finally {
        setLoading(false);
      }
    };

    fetchCurriculum();
  }, [selectedGrade, academicYear]);

  const toggleGradeExpansion = (grade: string) => {
    const newExpanded = new Set(expandedGrades);
    if (newExpanded.has(grade)) {
      newExpanded.delete(grade);
    } else {
      newExpanded.add(grade);
    }
    setExpandedGrades(newExpanded);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2 text-gray-600">Loading curriculum...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-red-800">Error loading curriculum</h3>
            <p className="mt-1 text-sm text-red-700">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!curriculumData || Object.keys(curriculumData.curriculum).length === 0) {
    return (
      <div className="text-center py-8">
        <div className="text-gray-500">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">No curriculum data available</h3>
          <p className="mt-1 text-sm text-gray-500">
            {selectedGrade ? `No subjects found for grade ${selectedGrade}` : 'No curriculum information available'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            Curriculum Overview
            {selectedGrade && (
              <span className="ml-2 text-sm font-normal text-gray-600">
                - Grade {selectedGrade}
              </span>
            )}
          </h3>
        </div>
        
        <div className="divide-y divide-gray-200">
          {Object.entries(curriculumData.curriculum).map(([grade, subjects]) => (
            <div key={grade} className="p-6">
              <button
                onClick={() => toggleGradeExpansion(grade)}
                className="flex items-center justify-between w-full text-left"
              >
                <h4 className="text-md font-medium text-gray-900">
                  Grade {grade}
                  <span className="ml-2 text-sm text-gray-500">
                    ({subjects.length} subjects)
                  </span>
                </h4>
                <svg
                  className={`h-5 w-5 text-gray-400 transform transition-transform ${
                    expandedGrades.has(grade) ? 'rotate-180' : ''
                  }`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              
              {expandedGrades.has(grade) && (
                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {subjects.map((subject: Subject) => (
                    <div key={subject.id} className="bg-gray-50 rounded-lg p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h5 className="font-medium text-gray-900">{subject.name}</h5>
                          {subject.code && (
                            <p className="text-sm text-gray-600 mt-1">Code: {subject.code}</p>
                          )}
                          {subject.credits && (
                            <p className="text-sm text-gray-600">Credits: {subject.credits}</p>
                          )}
                        </div>
                      </div>
                      
                      {subject.description && (
                        <p className="text-sm text-gray-700 mt-2">{subject.description}</p>
                      )}
                      
                      {subject.classes && subject.classes.length > 0 && (
                        <div className="mt-3">
                          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                            Classes
                          </p>
                          <div className="mt-1 space-y-1">
                            {subject.classes.map((classInfo) => (
                              <div key={classInfo.id} className="text-sm text-gray-600">
                                {classInfo.name}
                                {classInfo.teacher && (
                                  <span className="text-gray-500"> - {classInfo.teacher.name}</span>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CurriculumDisplay;
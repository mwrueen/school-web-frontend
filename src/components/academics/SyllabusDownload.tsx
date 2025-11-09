import React, { useState, useEffect } from 'react';
import { SyllabusData, SyllabusFile, Subject } from '../../types';
import { academicsService } from '../../services/academicsService';

interface SyllabusDownloadProps {
  selectedGrade?: string;
  academicYear?: string;
}

const SyllabusDownload: React.FC<SyllabusDownloadProps> = ({ 
  selectedGrade, 
  academicYear 
}) => {
  const [syllabusData, setSyllabusData] = useState<SyllabusData | null>(null);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<number | null>(null);
  const [expandedGrades, setExpandedGrades] = useState<Set<string>>(new Set());
  const [downloadingFiles, setDownloadingFiles] = useState<Set<number>>(new Set());

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Fetch syllabus data and subjects in parallel
        const [syllabusResponse, subjectsResponse] = await Promise.all([
          academicsService.getSyllabus(selectedGrade, selectedSubject || undefined, academicYear),
          academicsService.getSubjects(selectedGrade)
        ]);
        
        setSyllabusData(syllabusResponse);
        setSubjects(subjectsResponse);
        
        // Auto-expand selected grade or first grade if none selected
        if (selectedGrade) {
          setExpandedGrades(new Set([selectedGrade]));
        } else if (syllabusResponse.available_grades.length > 0) {
          setExpandedGrades(new Set([syllabusResponse.available_grades[0]]));
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load syllabus data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [selectedGrade, selectedSubject, academicYear]);

  const toggleGradeExpansion = (grade: string) => {
    const newExpanded = new Set(expandedGrades);
    if (newExpanded.has(grade)) {
      newExpanded.delete(grade);
    } else {
      newExpanded.add(grade);
    }
    setExpandedGrades(newExpanded);
  };

  const handleDownload = async (file: SyllabusFile) => {
    setDownloadingFiles(prev => new Set(prev).add(file.id));
    
    try {
      // Create a temporary link to trigger download
      const link = document.createElement('a');
      link.href = file.download_url;
      link.download = file.title;
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error('Download failed:', err);
      // You might want to show a toast notification here
    } finally {
      setDownloadingFiles(prev => {
        const newSet = new Set(prev);
        newSet.delete(file.id);
        return newSet;
      });
    }
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return '';
    
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getFileIcon = (fileType: string) => {
    switch (fileType.toLowerCase()) {
      case 'pdf':
        return (
          <svg className="h-5 w-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
          </svg>
        );
      case 'doc':
      case 'docx':
        return (
          <svg className="h-5 w-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
          </svg>
        );
      default:
        return (
          <svg className="h-5 w-5 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
          </svg>
        );
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2 text-gray-600">Loading syllabus...</span>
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
            <h3 className="text-sm font-medium text-red-800">Error loading syllabus</h3>
            <p className="mt-1 text-sm text-red-700">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!syllabusData || Object.keys(syllabusData.syllabus).length === 0) {
    return (
      <div className="text-center py-8">
        <div className="text-gray-500">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">No syllabus files available</h3>
          <p className="mt-1 text-sm text-gray-500">
            {selectedGrade ? `No syllabus files found for grade ${selectedGrade}` : 'No syllabus files available for download'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex flex-wrap gap-4">
          <div>
            <label htmlFor="subject-filter" className="block text-sm font-medium text-gray-700 mb-1">
              Filter by Subject
            </label>
            <select
              id="subject-filter"
              value={selectedSubject || ''}
              onChange={(e) => setSelectedSubject(e.target.value ? Number(e.target.value) : null)}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">All Subjects</option>
              {subjects.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {subject.name} ({subject.code})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Syllabus Files */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            Syllabus Downloads
            {selectedGrade && (
              <span className="ml-2 text-sm font-normal text-gray-600">
                - Grade {selectedGrade}
              </span>
            )}
          </h3>
        </div>
        
        <div className="divide-y divide-gray-200">
          {Object.entries(syllabusData.syllabus).map(([grade, subjects]) => (
            <div key={grade} className="p-6">
              <button
                onClick={() => toggleGradeExpansion(grade)}
                className="flex items-center justify-between w-full text-left"
              >
                <h4 className="text-md font-medium text-gray-900">
                  Grade {grade}
                  <span className="ml-2 text-sm text-gray-500">
                    ({Object.values(subjects).reduce((total, files) => total + files.length, 0)} files)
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
                <div className="mt-4 space-y-4">
                  {Object.entries(subjects).map(([subjectName, files]) => (
                    <div key={subjectName} className="bg-gray-50 rounded-lg p-4">
                      <h5 className="font-medium text-gray-900 mb-3">
                        {subjectName}
                        <span className="ml-2 text-sm text-gray-500">
                          ({files.length} files)
                        </span>
                      </h5>
                      
                      <div className="space-y-2">
                        {files.map((file: SyllabusFile) => (
                          <div
                            key={file.id}
                            className="flex items-center justify-between p-3 bg-white rounded border border-gray-200 hover:border-gray-300"
                          >
                            <div className="flex items-center space-x-3 flex-1">
                              {getFileIcon(file.file_type)}
                              <div className="flex-1 min-w-0">
                                <h6 className="text-sm font-medium text-gray-900 truncate">
                                  {file.title}
                                </h6>
                                {file.description && (
                                  <p className="text-xs text-gray-600 truncate">
                                    {file.description}
                                  </p>
                                )}
                                <div className="flex items-center space-x-4 mt-1 text-xs text-gray-500">
                                  <span className="uppercase">{file.file_type}</span>
                                  {file.file_size && (
                                    <span>{formatFileSize(file.file_size)}</span>
                                  )}
                                  <span>Updated {formatDate(file.updated_at)}</span>
                                </div>
                              </div>
                            </div>
                            
                            <button
                              onClick={() => handleDownload(file)}
                              disabled={downloadingFiles.has(file.id)}
                              className="ml-4 inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded text-blue-700 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {downloadingFiles.has(file.id) ? (
                                <>
                                  <svg className="animate-spin -ml-1 mr-1 h-3 w-3 text-blue-700" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                  </svg>
                                  Downloading...
                                </>
                              ) : (
                                <>
                                  <svg className="-ml-1 mr-1 h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                  </svg>
                                  Download
                                </>
                              )}
                            </button>
                          </div>
                        ))}
                      </div>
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

export default SyllabusDownload;
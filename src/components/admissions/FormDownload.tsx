import React, { useState } from 'react';
import { AdmissionForm } from '../../types';
import { admissionsService } from '../../services/admissionsService';

interface FormDownloadProps {
  forms: AdmissionForm[];
  availableGrades: string[];
  isLoading?: boolean;
}

const FormDownload: React.FC<FormDownloadProps> = ({ 
  forms, 
  availableGrades,
  isLoading = false 
}) => {
  const [selectedGrade, setSelectedGrade] = useState<string>('all');
  const [downloadingForms, setDownloadingForms] = useState<Set<number>>(new Set());

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getFileIcon = (fileType: string) => {
    switch (fileType.toLowerCase()) {
      case 'pdf':
        return (
          <svg className="w-6 h-6 text-red-500" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
          </svg>
        );
      case 'doc':
      case 'docx':
        return (
          <svg className="w-6 h-6 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
          </svg>
        );
      default:
        return (
          <svg className="w-6 h-6 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
          </svg>
        );
    }
  };

  const handleDownload = async (form: AdmissionForm) => {
    setDownloadingForms(prev => new Set(prev).add(form.id));
    
    try {
      const blob = await admissionsService.downloadForm(form.id);
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${form.title}.${form.file_type}`;
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      window.URL.revokeObjectURL(url);
      document.body.removeChild(link);
    } catch (error) {
      console.error('Download failed:', error);
      alert('Failed to download form. Please try again.');
    } finally {
      setDownloadingForms(prev => {
        const newSet = new Set(prev);
        newSet.delete(form.id);
        return newSet;
      });
    }
  };

  const filteredForms = forms.filter(form => 
    selectedGrade === 'all' || form.grade_levels.includes(selectedGrade)
  );

  const requiredForms = filteredForms.filter(form => form.is_required);
  const optionalForms = filteredForms.filter(form => !form.is_required);

  if (isLoading) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded mb-4"></div>
          <div className="h-10 bg-gray-200 rounded w-32 mb-6"></div>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-gray-100 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-xl font-semibold mb-6 text-gray-800">
        Admission Forms & Documents
      </h3>
      
      {/* Grade Filter */}
      <div className="mb-6">
        <label htmlFor="grade-filter" className="block text-sm font-medium text-gray-700 mb-2">
          Filter by Grade Level:
        </label>
        <select
          id="grade-filter"
          value={selectedGrade}
          onChange={(e) => setSelectedGrade(e.target.value)}
          className="border border-gray-300 rounded-md px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="all">All Grades</option>
          {availableGrades.map(grade => (
            <option key={grade} value={grade}>{grade}</option>
          ))}
        </select>
      </div>

      {/* Required Forms */}
      {requiredForms.length > 0 && (
        <div className="mb-8">
          <h4 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full mr-2">
              Required
            </span>
            Required Forms ({requiredForms.length})
          </h4>
          <div className="space-y-3">
            {requiredForms.map(form => (
              <div key={form.id} className="border border-red-200 rounded-lg p-4 bg-red-50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3 flex-1">
                    {getFileIcon(form.file_type)}
                    <div className="flex-1">
                      <h5 className="font-medium text-gray-800">{form.title}</h5>
                      <p className="text-sm text-gray-600 mb-1">{form.description}</p>
                      <div className="flex items-center space-x-4 text-xs text-gray-500">
                        <span>Type: {form.file_type.toUpperCase()}</span>
                        <span>Size: {formatFileSize(form.file_size)}</span>
                        <span>Updated: {formatDate(form.updated_at)}</span>
                        <span>Grades: {form.grade_levels.join(', ')}</span>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDownload(form)}
                    disabled={downloadingForms.has(form.id)}
                    className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
                  >
                    {downloadingForms.has(form.id) ? (
                      <>
                        <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <span>Downloading...</span>
                      </>
                    ) : (
                      <>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <span>Download</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Optional Forms */}
      {optionalForms.length > 0 && (
        <div>
          <h4 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full mr-2">
              Optional
            </span>
            Optional Forms ({optionalForms.length})
          </h4>
          <div className="space-y-3">
            {optionalForms.map(form => (
              <div key={form.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3 flex-1">
                    {getFileIcon(form.file_type)}
                    <div className="flex-1">
                      <h5 className="font-medium text-gray-800">{form.title}</h5>
                      <p className="text-sm text-gray-600 mb-1">{form.description}</p>
                      <div className="flex items-center space-x-4 text-xs text-gray-500">
                        <span>Type: {form.file_type.toUpperCase()}</span>
                        <span>Size: {formatFileSize(form.file_size)}</span>
                        <span>Updated: {formatDate(form.updated_at)}</span>
                        <span>Grades: {form.grade_levels.join(', ')}</span>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDownload(form)}
                    disabled={downloadingForms.has(form.id)}
                    className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
                  >
                    {downloadingForms.has(form.id) ? (
                      <>
                        <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <span>Downloading...</span>
                      </>
                    ) : (
                      <>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <span>Download</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {filteredForms.length === 0 && (
        <div className="text-center py-8">
          <p className="text-gray-500">No forms available for the selected grade level.</p>
        </div>
      )}

      {/* Download All Button */}
      {filteredForms.length > 0 && (
        <div className="mt-6 pt-6 border-t border-gray-200">
          <button
            onClick={() => {
              filteredForms.forEach(form => handleDownload(form));
            }}
            disabled={downloadingForms.size > 0}
            className="w-full bg-gray-600 text-white px-6 py-3 rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center space-x-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span>Download All Forms ({filteredForms.length})</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default FormDownload;
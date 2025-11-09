import React from 'react';
import { Assignment, AssignmentSubmission } from '../../types';

interface HomeworkTrackerProps {
  assignments: Assignment[];
  submissions: AssignmentSubmission[];
  onViewSubmissions: (assignmentId: number) => void;
  onEditAssignment: (assignment: Assignment) => void;
  onDeleteAssignment: (assignmentId: number) => void;
}

const HomeworkTracker: React.FC<HomeworkTrackerProps> = ({
  assignments,
  submissions,
  onViewSubmissions,
  onEditAssignment,
  onDeleteAssignment
}) => {
  const getAssignmentTypeIcon = (type: string) => {
    switch (type) {
      case 'homework': return '📝';
      case 'quiz': return '❓';
      case 'exam': return '📊';
      case 'project': return '🎯';
      default: return '📋';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'bg-gray-100 text-gray-800';
      case 'published': return 'bg-green-100 text-green-800';
      case 'closed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const getCompletionRate = (assignment: Assignment) => {
    if (!assignment.submissions_count) return 0;
    return Math.round((assignment.submissions_count / 30) * 100); // Assuming 30 students per class
  };

  const getGradingProgress = (assignment: Assignment) => {
    if (!assignment.submissions_count || !assignment.graded_count) return 0;
    return Math.round((assignment.graded_count / assignment.submissions_count) * 100);
  };

  return (
    <div className="bg-white rounded-lg shadow-md">
      <div className="p-4 border-b">
        <h2 className="text-xl font-semibold text-gray-800">Assignment Tracker</h2>
        <p className="text-sm text-gray-600 mt-1">Monitor assignment progress and submissions</p>
      </div>

      {assignments.length === 0 ? (
        <div className="p-8 text-center text-gray-500">
          <span className="text-4xl block mb-2">📝</span>
          <p>No assignments found</p>
          <p className="text-sm">Create your first assignment to get started</p>
        </div>
      ) : (
        <div className="divide-y divide-gray-200">
          {assignments.map((assignment) => (
            <div key={assignment.id} className="p-4 hover:bg-gray-50 transition-colors">
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-3 flex-1">
                  <span className="text-2xl">{getAssignmentTypeIcon(assignment.assignment_type)}</span>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <h3 className="font-semibold text-gray-800">{assignment.title}</h3>
                      <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(assignment.status)}`}>
                        {assignment.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{assignment.description}</p>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs text-gray-500">
                      <div>
                        <span className="font-medium">Due:</span> {formatDate(assignment.due_date)}
                      </div>
                      <div>
                        <span className="font-medium">Points:</span> {assignment.max_points}
                      </div>
                      <div>
                        <span className="font-medium">Submissions:</span> {assignment.submissions_count || 0}
                      </div>
                      <div>
                        <span className="font-medium">Graded:</span> {assignment.graded_count || 0}
                      </div>
                    </div>

                    {/* Progress Bars */}
                    <div className="mt-3 space-y-2">
                      <div>
                        <div className="flex justify-between text-xs text-gray-600 mb-1">
                          <span>Completion Rate</span>
                          <span>{getCompletionRate(assignment)}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full" 
                            style={{ width: `${getCompletionRate(assignment)}%` }}
                          ></div>
                        </div>
                      </div>
                      
                      <div>
                        <div className="flex justify-between text-xs text-gray-600 mb-1">
                          <span>Grading Progress</span>
                          <span>{getGradingProgress(assignment)}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-green-600 h-2 rounded-full" 
                            style={{ width: `${getGradingProgress(assignment)}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2 ml-4">
                  <button
                    onClick={() => onViewSubmissions(assignment.id)}
                    className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                  >
                    View Submissions
                  </button>
                  <button
                    onClick={() => onEditAssignment(assignment)}
                    className="text-gray-600 hover:text-gray-800 text-sm font-medium"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => onDeleteAssignment(assignment.id)}
                    className="text-red-600 hover:text-red-800 text-sm font-medium"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default HomeworkTracker;
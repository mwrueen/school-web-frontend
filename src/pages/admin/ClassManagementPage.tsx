import React, { useState, useEffect } from 'react';
import { ClassManagementData, ClassScheduleForm, ResourceUploadForm, ClassSchedule } from '../../types';
import { classManagementService } from '../../services/classManagementService';
import ScheduleForm from '../../components/classManagement/ScheduleForm';
import WeeklyScheduleGrid from '../../components/classManagement/WeeklyScheduleGrid';
import ResourceManager from '../../components/classManagement/ResourceManager';

type ActiveTab = 'schedule' | 'resources';

const ClassManagementPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('schedule');
  const [classData, setClassData] = useState<ClassManagementData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Schedule form state
  const [showScheduleForm, setShowScheduleForm] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<ClassSchedule | null>(null);
  const [scheduleLoading, setScheduleLoading] = useState(false);
  
  // Resource upload state
  const [resourceUploading, setResourceUploading] = useState(false);

  useEffect(() => {
    fetchClassData();
  }, []);

  const fetchClassData = async () => {
    try {
      setLoading(true);
      const data = await classManagementService.getClassManagementData();
      setClassData(data);
      setError(null);
    } catch (err) {
      setError('Failed to load class management data');
      console.error('Class management data fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSchedule = async (scheduleData: ClassScheduleForm) => {
    try {
      setScheduleLoading(true);
      const newSchedule = await classManagementService.createSchedule(scheduleData);
      
      if (classData) {
        setClassData({
          ...classData,
          schedules: [...classData.schedules, newSchedule]
        });
      }
      
      setShowScheduleForm(false);
      setEditingSchedule(null);
    } catch (err) {
      console.error('Error creating schedule:', err);
      alert('Failed to create schedule. Please try again.');
    } finally {
      setScheduleLoading(false);
    }
  };

  const handleUpdateSchedule = async (scheduleData: ClassScheduleForm) => {
    if (!editingSchedule) return;
    
    try {
      setScheduleLoading(true);
      const updatedSchedule = await classManagementService.updateSchedule(editingSchedule.id, scheduleData);
      
      if (classData) {
        setClassData({
          ...classData,
          schedules: classData.schedules.map(schedule =>
            schedule.id === editingSchedule.id ? updatedSchedule : schedule
          )
        });
      }
      
      setShowScheduleForm(false);
      setEditingSchedule(null);
    } catch (err) {
      console.error('Error updating schedule:', err);
      alert('Failed to update schedule. Please try again.');
    } finally {
      setScheduleLoading(false);
    }
  };

  const handleScheduleEdit = (schedule: ClassSchedule) => {
    setEditingSchedule(schedule);
    setShowScheduleForm(true);
  };

  const handleScheduleDelete = async (scheduleId: number) => {
    if (!window.confirm('Are you sure you want to delete this schedule?')) return;
    
    try {
      await classManagementService.deleteSchedule(scheduleId);
      
      if (classData) {
        setClassData({
          ...classData,
          schedules: classData.schedules.filter(schedule => schedule.id !== scheduleId)
        });
      }
    } catch (err) {
      console.error('Error deleting schedule:', err);
      alert('Failed to delete schedule. Please try again.');
    }
  };

  const handleScheduleMove = async (scheduleId: number, newDay: number, newTime: string) => {
    try {
      const updatedSchedule = await classManagementService.updateSchedule(scheduleId, {
        day_of_week: newDay,
        start_time: newTime
      });
      
      if (classData) {
        setClassData({
          ...classData,
          schedules: classData.schedules.map(schedule =>
            schedule.id === scheduleId ? updatedSchedule : schedule
          )
        });
      }
    } catch (err) {
      console.error('Error moving schedule:', err);
      alert('Failed to move schedule. Please try again.');
    }
  };

  const handleResourceUpload = async (resourceData: ResourceUploadForm) => {
    try {
      setResourceUploading(true);
      const newResource = await classManagementService.uploadResource(resourceData);
      
      if (classData) {
        setClassData({
          ...classData,
          resources: [...classData.resources, newResource]
        });
      }
    } catch (err) {
      console.error('Error uploading resource:', err);
      alert('Failed to upload resource. Please try again.');
    } finally {
      setResourceUploading(false);
    }
  };

  const handleResourceDelete = async (resourceId: number) => {
    if (!window.confirm('Are you sure you want to delete this resource?')) return;
    
    try {
      await classManagementService.deleteResource(resourceId);
      
      if (classData) {
        setClassData({
          ...classData,
          resources: classData.resources.filter(resource => resource.id !== resourceId)
        });
      }
    } catch (err) {
      console.error('Error deleting resource:', err);
      alert('Failed to delete resource. Please try again.');
    }
  };

  const handleFormCancel = () => {
    setShowScheduleForm(false);
    setEditingSchedule(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !classData) {
    return (
      <div className="text-center py-12">
        <div className="text-red-600 mb-4">
          <span className="text-4xl block mb-2">⚠️</span>
          <p className="text-lg">{error || 'Failed to load class management data'}</p>
        </div>
        <button 
          onClick={fetchClassData}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Class Management</h1>
        <p className="text-gray-600 mt-1">Manage class schedules, subjects, and resources</p>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('schedule')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'schedule'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            📅 Schedule Management
          </button>
          <button
            onClick={() => setActiveTab('resources')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'resources'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            📚 Resource Management
          </button>
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'schedule' && (
        <div className="space-y-6">
          {/* Schedule Actions */}
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-xl font-semibold text-gray-800">Class Schedules</h2>
              <p className="text-sm text-gray-600 mt-1">
                Create and manage class schedules for the week
              </p>
            </div>
            <button
              onClick={() => setShowScheduleForm(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              ➕ Add Schedule
            </button>
          </div>

          {/* Schedule Form */}
          {showScheduleForm && (
            <ScheduleForm
              classes={classData.classes}
              subjects={classData.subjects}
              onSubmit={editingSchedule ? handleUpdateSchedule : handleCreateSchedule}
              onCancel={handleFormCancel}
              initialData={editingSchedule ? {
                class_id: editingSchedule.class_id,
                subject_id: editingSchedule.subject_id,
                day_of_week: editingSchedule.day_of_week,
                start_time: editingSchedule.start_time,
                end_time: editingSchedule.end_time,
                room: editingSchedule.room
              } : undefined}
              isLoading={scheduleLoading}
            />
          )}

          {/* Weekly Schedule Grid */}
          <WeeklyScheduleGrid
            schedules={classData.schedules}
            classes={classData.classes}
            subjects={classData.subjects}
            onScheduleEdit={handleScheduleEdit}
            onScheduleDelete={handleScheduleDelete}
            onScheduleMove={handleScheduleMove}
          />
        </div>
      )}

      {activeTab === 'resources' && (
        <ResourceManager
          resources={classData.resources}
          classes={classData.classes}
          subjects={classData.subjects}
          onUpload={handleResourceUpload}
          onDelete={handleResourceDelete}
          isUploading={resourceUploading}
        />
      )}
    </div>
  );
};

export default ClassManagementPage;
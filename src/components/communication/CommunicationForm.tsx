import React, { useState } from 'react';
import { CommunicationForm as CommunicationFormType, ClassInfo } from '../../types';

interface CommunicationFormProps {
  classes: ClassInfo[];
  onSubmit: (messageData: CommunicationFormType) => void;
  onCancel: () => void;
  initialData?: Partial<CommunicationFormType>;
  isLoading?: boolean;
}

const CommunicationForm: React.FC<CommunicationFormProps> = ({
  classes,
  onSubmit,
  onCancel,
  initialData,
  isLoading = false
}) => {
  const [formData, setFormData] = useState<CommunicationFormType>({
    title: initialData?.title || '',
    content: initialData?.content || '',
    type: initialData?.type || 'announcement',
    priority: initialData?.priority || 'medium',
    target_audience: initialData?.target_audience || 'all',
    class_ids: initialData?.class_ids || [],
    scheduled_at: initialData?.scheduled_at || ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const messageTypes = [
    { value: 'announcement', label: '📢 Announcement', description: 'General announcements' },
    { value: 'notice', label: '📋 Notice', description: 'Important notices' },
    { value: 'schedule', label: '📅 Schedule', description: 'Schedule updates' },
    { value: 'alert', label: '🚨 Alert', description: 'Urgent alerts' }
  ];

  const priorities = [
    { value: 'low', label: 'Low', color: 'text-gray-600' },
    { value: 'medium', label: 'Medium', color: 'text-blue-600' },
    { value: 'high', label: 'High', color: 'text-orange-600' },
    { value: 'urgent', label: 'Urgent', color: 'text-red-600' }
  ];

  const audiences = [
    { value: 'all', label: 'Everyone' },
    { value: 'students', label: 'Students Only' },
    { value: 'parents', label: 'Parents Only' },
    { value: 'teachers', label: 'Teachers Only' },
    { value: 'specific_class', label: 'Specific Classes' }
  ];

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }
    if (!formData.content.trim()) {
      newErrors.content = 'Content is required';
    }
    if (formData.target_audience === 'specific_class' && (!formData.class_ids || formData.class_ids.length === 0)) {
      newErrors.class_ids = 'Please select at least one class';
    }
    if (formData.scheduled_at) {
      const scheduledDate = new Date(formData.scheduled_at);
      const now = new Date();
      if (scheduledDate <= now) {
        newErrors.scheduled_at = 'Scheduled time must be in the future';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      const submitData = { ...formData };
      if (submitData.target_audience !== 'specific_class') {
        submitData.class_ids = undefined;
      }
      onSubmit(submitData);
    }
  };

  const handleClassSelection = (classId: number, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      class_ids: checked 
        ? [...(prev.class_ids || []), classId]
        : (prev.class_ids || []).filter(id => id !== classId)
    }));
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-xl font-semibold text-gray-800 mb-6">
        {initialData ? 'Edit Message' : 'Create New Message'}
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Title *
          </label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.title ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="Enter message title"
          />
          {errors.title && <p className="text-red-500 text-sm mt-1">{errors.title}</p>}
        </div>

        {/* Content */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Content *
          </label>
          <textarea
            value={formData.content}
            onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
            rows={6}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.content ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="Enter message content"
          />
          {errors.content && <p className="text-red-500 text-sm mt-1">{errors.content}</p>}
        </div>

        {/* Type and Priority */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Message Type
            </label>
            <select
              value={formData.type}
              onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as any }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {messageTypes.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Priority
            </label>
            <select
              value={formData.priority}
              onChange={(e) => setFormData(prev => ({ ...prev, priority: e.target.value as any }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {priorities.map((priority) => (
                <option key={priority.value} value={priority.value}>
                  {priority.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Target Audience */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Target Audience
          </label>
          <select
            value={formData.target_audience}
            onChange={(e) => setFormData(prev => ({ ...prev, target_audience: e.target.value as any }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {audiences.map((audience) => (
              <option key={audience.value} value={audience.value}>
                {audience.label}
              </option>
            ))}
          </select>
        </div>

        {/* Class Selection (if specific classes selected) */}
        {formData.target_audience === 'specific_class' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Classes *
            </label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-32 overflow-y-auto border border-gray-300 rounded-md p-3">
              {classes.map((cls) => (
                <label key={cls.id} className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={(formData.class_ids || []).includes(cls.id)}
                    onChange={(e) => handleClassSelection(cls.id, e.target.checked)}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <span className="text-sm">{cls.name}</span>
                </label>
              ))}
            </div>
            {errors.class_ids && <p className="text-red-500 text-sm mt-1">{errors.class_ids}</p>}
          </div>
        )}

        {/* Schedule for Later */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Schedule for Later (Optional)
          </label>
          <input
            type="datetime-local"
            value={formData.scheduled_at}
            onChange={(e) => setFormData(prev => ({ ...prev, scheduled_at: e.target.value }))}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.scheduled_at ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {errors.scheduled_at && <p className="text-red-500 text-sm mt-1">{errors.scheduled_at}</p>}
          <p className="text-xs text-gray-500 mt-1">Leave empty to publish immediately</p>
        </div>

        {/* Form Actions */}
        <div className="flex justify-end space-x-3 pt-4">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-gray-600 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
            disabled={isLoading}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {isLoading ? 'Saving...' : (formData.scheduled_at ? 'Schedule Message' : 'Send Message')}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CommunicationForm;
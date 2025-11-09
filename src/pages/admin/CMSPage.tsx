import React, { useState } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import ContentList from '../../components/cms/ContentList';
import ContentEditor from '../../components/cms/ContentEditor';
import ContentVersions from '../../components/cms/ContentVersions';
import MediaLibrary from '../../components/cms/MediaLibrary';

const CMSPage: React.FC = () => {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState('content');

  const tabs = [
    { id: 'content', name: 'Content', path: '/admin/cms/content' },
    { id: 'media', name: 'Media Library', path: '/admin/cms/media' }
  ];

  const handleBulkAction = async (action: string, contentIds: number[]) => {
    try {
      const response = await fetch('/api/cms/content/bulk-action', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          action,
          content_ids: contentIds
        })
      });

      if (response.ok) {
        // Refresh the content list
        window.location.reload();
      } else {
        const error = await response.json();
        console.error('Bulk action failed:', error.message);
      }
    } catch (error) {
      console.error('Error performing bulk action:', error);
    }
  };

  const handleDeleteContent = async (content: any) => {
    if (!window.confirm(`Are you sure you want to delete "${content.title}"?`)) return;

    try {
      const response = await fetch(`/api/cms/content/${content.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        // Refresh the content list
        window.location.reload();
      } else {
        const error = await response.json();
        console.error('Delete failed:', error.message);
      }
    } catch (error) {
      console.error('Error deleting content:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Content Management System</h1>
          <p className="mt-2 text-gray-600">
            Manage your website content, media files, and publishing workflow.
          </p>
        </div>

        <Routes>
          {/* Main CMS Dashboard */}
          <Route path="/" element={
            <div>
              {/* Navigation Tabs */}
              <div className="border-b border-gray-200 mb-6">
                <nav className="-mb-px flex space-x-8">
                  {tabs.map((tab) => (
                    <Link
                      key={tab.id}
                      to={tab.path}
                      className={`py-2 px-1 border-b-2 font-medium text-sm ${
                        location.pathname === tab.path
                          ? 'border-blue-500 text-blue-600'
                          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      {tab.name}
                    </Link>
                  ))}
                </nav>
              </div>

              {/* Dashboard Overview */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white p-6 rounded-lg shadow">
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Quick Actions</h3>
                  <div className="space-y-2">
                    <Link
                      to="/admin/cms/content/new"
                      className="block w-full text-left px-4 py-2 text-sm text-blue-600 hover:bg-blue-50 rounded"
                    >
                      Create New Content
                    </Link>
                    <Link
                      to="/admin/cms/media"
                      className="block w-full text-left px-4 py-2 text-sm text-blue-600 hover:bg-blue-50 rounded"
                    >
                      Upload Media
                    </Link>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-lg shadow">
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Recent Activity</h3>
                  <div className="text-sm text-gray-500">
                    <p>No recent activity</p>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-lg shadow">
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Content Stats</h3>
                  <div className="text-sm text-gray-500">
                    <p>Loading statistics...</p>
                  </div>
                </div>
              </div>

              {/* Default Content List */}
              <ContentList
                onBulkAction={handleBulkAction}
                onDelete={handleDeleteContent}
                onEdit={(content) => window.location.href = `/admin/cms/content/${content.id}/edit`}
              />
            </div>
          } />

          {/* Content Management Routes */}
          <Route path="/content" element={
            <ContentList
              onBulkAction={handleBulkAction}
              onDelete={handleDeleteContent}
              onEdit={(content) => window.location.href = `/admin/cms/content/${content.id}/edit`}
            />
          } />
          
          <Route path="/content/new" element={
            <ContentEditor mode="create" />
          } />
          
          <Route path="/content/:id/edit" element={
            <ContentEditor mode="edit" />
          } />
          
          <Route path="/content/:id/versions" element={
            <ContentVersions />
          } />

          {/* Media Library Routes */}
          <Route path="/media" element={
            <MediaLibrary />
          } />
        </Routes>
      </div>
    </div>
  );
};

export default CMSPage;
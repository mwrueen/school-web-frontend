import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

interface ContentVersion {
  id: number;
  version_number: number;
  title: string;
  content: string;
  meta_data: any;
  change_summary: string;
  is_current: boolean;
  created_at: string;
  created_by: {
    id: number;
    name: string;
  };
}

interface Content {
  id: number;
  title: string;
  slug: string;
  type: string;
  status: string;
  current_version_id: number;
}

const ContentVersions: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [content, setContent] = useState<Content | null>(null);
  const [versions, setVersions] = useState<ContentVersion[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedVersions, setSelectedVersions] = useState<number[]>([]);
  const [showDiff, setShowDiff] = useState<{ v1: number; v2: number } | null>(null);

  useEffect(() => {
    if (id) {
      fetchContent();
      fetchVersions();
    }
  }, [id]);

  const fetchContent = async () => {
    try {
      const response = await fetch(`/api/cms/content/${id}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setContent(data.data);
      }
    } catch (error) {
      console.error('Error fetching content:', error);
    }
  };

  const fetchVersions = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/cms/content/${id}/versions`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setVersions(data.data);
      }
    } catch (error) {
      console.error('Error fetching versions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePublishVersion = async (versionId: number) => {
    if (!window.confirm('Are you sure you want to publish this version?')) return;

    try {
      const response = await fetch(`/api/cms/content/${id}/publish-version`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ version_id: versionId })
      });

      if (response.ok) {
        await fetchContent();
        await fetchVersions();
      } else {
        const error = await response.json();
        console.error('Failed to publish version:', error.message);
      }
    } catch (error) {
      console.error('Error publishing version:', error);
    }
  };

  const handleCompareVersions = () => {
    if (selectedVersions.length === 2) {
      setShowDiff({
        v1: Math.min(...selectedVersions),
        v2: Math.max(...selectedVersions)
      });
    }
  };

  const handleVersionSelect = (versionId: number) => {
    if (selectedVersions.includes(versionId)) {
      setSelectedVersions(selectedVersions.filter(id => id !== versionId));
    } else if (selectedVersions.length < 2) {
      setSelectedVersions([...selectedVersions, versionId]);
    } else {
      setSelectedVersions([selectedVersions[1], versionId]);
    }
  };

  const getVersionById = (versionId: number) => {
    return versions.find(v => v.id === versionId);
  };

  const renderDiff = () => {
    if (!showDiff) return null;

    const v1 = getVersionById(showDiff.v1);
    const v2 = getVersionById(showDiff.v2);

    if (!v1 || !v2) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg max-w-6xl w-full mx-4 max-h-[90vh] overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-medium text-gray-900">
                Compare Versions: v{v1.version_number} vs v{v2.version_number}
              </h3>
              <button
                onClick={() => setShowDiff(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                ×
              </button>
            </div>
          </div>
          <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-gray-900 mb-2">
                  Version {v1.version_number} - {new Date(v1.created_at).toLocaleDateString()}
                </h4>
                <div className="bg-gray-50 p-4 rounded border">
                  <h5 className="font-medium mb-2">Title:</h5>
                  <p className="mb-4">{v1.title}</p>
                  <h5 className="font-medium mb-2">Content:</h5>
                  <div className="prose prose-sm max-w-none">
                    {v1.content.substring(0, 500)}...
                  </div>
                </div>
              </div>
              <div>
                <h4 className="font-medium text-gray-900 mb-2">
                  Version {v2.version_number} - {new Date(v2.created_at).toLocaleDateString()}
                </h4>
                <div className="bg-gray-50 p-4 rounded border">
                  <h5 className="font-medium mb-2">Title:</h5>
                  <p className="mb-4">{v2.title}</p>
                  <h5 className="font-medium mb-2">Content:</h5>
                  <div className="prose prose-sm max-w-none">
                    {v2.content.substring(0, 500)}...
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="bg-white shadow rounded-lg">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-lg font-medium text-gray-900">
                Content Versions
              </h2>
              {content && (
                <p className="text-sm text-gray-500 mt-1">
                  {content.title} - {content.type}
                </p>
              )}
            </div>
            <div className="flex space-x-2">
              {selectedVersions.length === 2 && (
                <button
                  onClick={handleCompareVersions}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700"
                >
                  Compare Selected
                </button>
              )}
              <button
                onClick={() => navigate('/admin/cms/content')}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                Back to Content
              </button>
            </div>
          </div>
        </div>

        {/* Instructions */}
        <div className="px-6 py-3 bg-blue-50 border-b border-gray-200">
          <p className="text-sm text-blue-700">
            Select up to 2 versions to compare them. Click "Publish" to make a version live.
          </p>
        </div>

        {/* Versions List */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left">
                  <span className="text-xs font-medium text-gray-500 uppercase">
                    Compare
                  </span>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Version
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Title
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Changes
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Author
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Created
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {versions.map((version) => (
                <tr key={version.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={selectedVersions.includes(version.id)}
                      onChange={() => handleVersionSelect(version.id)}
                      className="rounded border-gray-300"
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <span className="text-sm font-medium text-gray-900">
                        v{version.version_number}
                      </span>
                      {version.is_current && (
                        <span className="ml-2 px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">
                          Current
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900 max-w-xs truncate">
                      {version.title}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-500 max-w-xs">
                      {version.change_summary || 'No summary provided'}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {version.created_by.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(version.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {version.is_current ? (
                      <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">
                        Published
                      </span>
                    ) : (
                      <span className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-800 rounded-full">
                        Draft
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => {
                          // Preview version in new tab
                          const previewWindow = window.open('', '_blank');
                          if (previewWindow) {
                            previewWindow.document.write(`
                              <html>
                                <head>
                                  <title>${version.title}</title>
                                  <style>
                                    body { font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; }
                                    h1 { color: #333; }
                                    .content { line-height: 1.6; }
                                  </style>
                                </head>
                                <body>
                                  <h1>${version.title}</h1>
                                  <div class="content">${version.content}</div>
                                </body>
                              </html>
                            `);
                            previewWindow.document.close();
                          }
                        }}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        Preview
                      </button>
                      {!version.is_current && (
                        <button
                          onClick={() => handlePublishVersion(version.id)}
                          className="text-green-600 hover:text-green-900"
                        >
                          Publish
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {versions.length === 0 && (
          <div className="px-6 py-12 text-center">
            <div className="text-gray-500">No versions found</div>
          </div>
        )}
      </div>

      {/* Diff Modal */}
      {renderDiff()}
    </div>
  );
};

export default ContentVersions;
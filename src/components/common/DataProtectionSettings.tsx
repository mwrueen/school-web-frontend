import React, { useState, useEffect } from 'react';
import { validateField, ValidationRule } from '../../utils/validation';

interface ConsentStatus {
  label: string;
  granted: boolean;
  granted_at?: string;
  purposes: string[];
}

interface ConsentData {
  user_id: number;
  consents: Record<string, ConsentStatus>;
  available_purposes: Record<string, string>;
}

interface DataProtectionSettingsProps {
  onConsentChange?: (consentType: string, granted: boolean) => void;
}

const DataProtectionSettings: React.FC<DataProtectionSettingsProps> = ({
  onConsentChange
}) => {
  const [consentData, setConsentData] = useState<ConsentData | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteReason, setDeleteReason] = useState('');
  const [deleteReasonError, setDeleteReasonError] = useState<string | null>(null);

  useEffect(() => {
    fetchConsentStatus();
  }, []);

  const fetchConsentStatus = async () => {
    try {
      const response = await fetch('/api/data-protection/consent-status', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const result = await response.json();
        setConsentData(result.data);
      } else {
        console.error('Failed to fetch consent status');
      }
    } catch (error) {
      console.error('Error fetching consent status:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleConsentToggle = async (consentType: string, granted: boolean) => {
    setUpdating(consentType);

    try {
      if (granted) {
        // Grant consent with all available purposes
        const purposes = Object.keys(consentData?.available_purposes || {});
        
        const response = await fetch('/api/data-protection/grant-consent', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            consent_type: consentType,
            purposes: purposes,
          }),
        });

        if (response.ok) {
          await fetchConsentStatus();
          onConsentChange?.(consentType, true);
        } else {
          console.error('Failed to grant consent');
        }
      } else {
        // Revoke consent
        const response = await fetch('/api/data-protection/revoke-consent', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            reason: 'User requested revocation',
          }),
        });

        if (response.ok) {
          await fetchConsentStatus();
          onConsentChange?.(consentType, false);
        } else {
          console.error('Failed to revoke consent');
        }
      }
    } catch (error) {
      console.error('Error updating consent:', error);
    } finally {
      setUpdating(null);
    }
  };

  const handleExportData = async () => {
    try {
      const response = await fetch('/api/data-protection/export-data', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const result = await response.json();
        
        // Create and download JSON file
        const dataStr = JSON.stringify(result.data, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `user-data-export-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        URL.revokeObjectURL(url);
        setShowExportModal(false);
      } else {
        console.error('Failed to export data');
      }
    } catch (error) {
      console.error('Error exporting data:', error);
    }
  };

  const handleDeleteAccount = async () => {
    // Validate delete reason
    const reasonValidation = validateField(
      deleteReason,
      { required: true, minLength: 10, maxLength: 500 },
      'Deletion reason'
    );

    if (!reasonValidation.isValid) {
      setDeleteReasonError(reasonValidation.error);
      return;
    }

    try {
      const response = await fetch('/api/data-protection/request-deletion', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          reason: deleteReason,
          confirm_deletion: true,
          soft_delete: true, // Anonymize instead of hard delete
        }),
      });

      if (response.ok) {
        alert('Account deletion request submitted successfully. Your account will be anonymized.');
        setShowDeleteModal(false);
        // Redirect to logout or home page
        window.location.href = '/';
      } else {
        console.error('Failed to request account deletion');
      }
    } catch (error) {
      console.error('Error requesting account deletion:', error);
    }
  };

  if (loading) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded mb-4"></div>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-gray-100 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!consentData) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-md">
        <p className="text-red-600">Failed to load data protection settings.</p>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-xl font-semibold mb-6 text-gray-800">
        Data Protection & Privacy Settings
      </h3>

      {/* Consent Management */}
      <div className="mb-8">
        <h4 className="text-lg font-medium mb-4 text-gray-700">Consent Management</h4>
        <div className="space-y-4">
          {Object.entries(consentData.consents).map(([type, consent]) => (
            <div key={type} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <h5 className="font-medium text-gray-800">{consent.label}</h5>
                  <p className="text-sm text-gray-600 mt-1">
                    {consent.granted 
                      ? `Granted on ${new Date(consent.granted_at!).toLocaleDateString()}`
                      : 'Not granted'
                    }
                  </p>
                  {consent.granted && consent.purposes.length > 0 && (
                    <div className="mt-2">
                      <p className="text-xs text-gray-500">Purposes:</p>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {consent.purposes.map(purpose => (
                          <span key={purpose} className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                            {consentData.available_purposes[purpose] || purpose}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                <div className="ml-4">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={consent.granted}
                      onChange={(e) => handleConsentToggle(type, e.target.checked)}
                      disabled={updating === type}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <span className="ml-2 text-sm text-gray-700">
                      {updating === type ? 'Updating...' : (consent.granted ? 'Granted' : 'Grant')}
                    </span>
                  </label>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Data Rights */}
      <div className="mb-8">
        <h4 className="text-lg font-medium mb-4 text-gray-700">Your Data Rights</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={() => setShowExportModal(true)}
            className="bg-blue-600 text-white px-4 py-3 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
          >
            <div className="flex items-center justify-center space-x-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span>Export My Data</span>
            </div>
          </button>

          <button
            onClick={() => setShowDeleteModal(true)}
            className="bg-red-600 text-white px-4 py-3 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors"
          >
            <div className="flex items-center justify-center space-x-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              <span>Delete My Account</span>
            </div>
          </button>
        </div>
      </div>

      {/* Privacy Information */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <h5 className="font-medium text-gray-800 mb-2">Privacy Information</h5>
        <p className="text-sm text-gray-600 mb-2">
          We are committed to protecting your privacy and personal data in accordance with GDPR and other applicable data protection laws.
        </p>
        <a
          href="/privacy-policy"
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 hover:text-blue-800 text-sm underline"
        >
          Read our full Privacy Policy
        </a>
      </div>

      {/* Export Data Modal */}
      {showExportModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">Export Your Data</h3>
            <p className="text-gray-600 mb-6">
              This will download a JSON file containing all your personal data stored in our system.
            </p>
            <div className="flex space-x-4">
              <button
                onClick={handleExportData}
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                Download Data
              </button>
              <button
                onClick={() => setShowExportModal(false)}
                className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Account Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4 text-red-600">Delete Account</h3>
            <p className="text-gray-600 mb-4">
              This action will anonymize your account and personal data. This cannot be undone.
            </p>
            
            <div className="mb-4">
              <label htmlFor="deleteReason" className="block text-sm font-medium text-gray-700 mb-2">
                Reason for deletion (required):
              </label>
              <textarea
                id="deleteReason"
                value={deleteReason}
                onChange={(e) => {
                  setDeleteReason(e.target.value);
                  setDeleteReasonError(null);
                }}
                placeholder="Please explain why you want to delete your account..."
                rows={3}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                  deleteReasonError 
                    ? 'border-red-300 focus:border-red-500 focus:ring-red-500' 
                    : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'
                }`}
              />
              {deleteReasonError && (
                <p className="mt-1 text-sm text-red-600">{deleteReasonError}</p>
              )}
            </div>

            <div className="flex space-x-4">
              <button
                onClick={handleDeleteAccount}
                disabled={!deleteReason.trim()}
                className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Confirm Deletion
              </button>
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setDeleteReason('');
                  setDeleteReasonError(null);
                }}
                className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DataProtectionSettings;
import React, { useState } from 'react';
import { AdmissionStep } from '../../types';

interface AdmissionProcessGuideProps {
  steps: AdmissionStep[];
  isLoading?: boolean;
}

const AdmissionProcessGuide: React.FC<AdmissionProcessGuideProps> = ({ 
  steps, 
  isLoading = false 
}) => {
  const [expandedStep, setExpandedStep] = useState<number | null>(null);

  const toggleStep = (stepId: number) => {
    setExpandedStep(expandedStep === stepId ? null : stepId);
  };

  if (isLoading) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded mb-4"></div>
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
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
        Interactive Admission Process Guide
      </h3>
      
      <div className="space-y-4">
        {steps.map((step, index) => (
          <div 
            key={step.id}
            className={`border rounded-lg transition-all duration-300 ${
              expandedStep === step.id 
                ? 'border-blue-500 shadow-md' 
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <button
              onClick={() => toggleStep(step.id)}
              className="w-full p-4 text-left flex items-center justify-between hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center space-x-4">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-semibold ${
                  step.is_completed 
                    ? 'bg-green-500' 
                    : expandedStep === step.id 
                      ? 'bg-blue-500' 
                      : 'bg-gray-400'
                }`}>
                  {step.is_completed ? '✓' : step.step_number}
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800">{step.title}</h4>
                  <p className="text-sm text-gray-600">{step.description}</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                  {step.estimated_duration}
                </span>
                <svg 
                  className={`w-5 h-5 text-gray-400 transition-transform ${
                    expandedStep === step.id ? 'rotate-180' : ''
                  }`}
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </button>
            
            {expandedStep === step.id && (
              <div className="px-4 pb-4 border-t border-gray-100">
                <div className="mt-4">
                  <h5 className="font-medium text-gray-800 mb-2">Requirements:</h5>
                  <ul className="list-disc list-inside space-y-1 text-gray-600 ml-4">
                    {step.requirements.map((requirement, reqIndex) => (
                      <li key={reqIndex} className="text-sm">{requirement}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
      
      <div className="mt-6 p-4 bg-blue-50 rounded-lg">
        <div className="flex items-start space-x-3">
          <div className="text-blue-500 mt-1">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
          </div>
          <div>
            <h5 className="font-medium text-blue-800 mb-1">Important Note</h5>
            <p className="text-sm text-blue-700">
              Please complete each step in order. Some steps may require completion of previous steps before proceeding.
              Contact our admissions office if you need assistance at any stage.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdmissionProcessGuide;
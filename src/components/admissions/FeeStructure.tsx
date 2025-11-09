import React, { useState } from 'react';
import { FeeStructureItem } from '../../types';

interface FeeStructureProps {
  feeStructure: FeeStructureItem[];
  availableGrades: string[];
  isLoading?: boolean;
}

const FeeStructure: React.FC<FeeStructureProps> = ({ 
  feeStructure, 
  availableGrades,
  isLoading = false 
}) => {
  const [selectedGrade, setSelectedGrade] = useState<string>('all');
  const [groupBy, setGroupBy] = useState<'category' | 'grade'>('category');

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'USD'
    }).format(amount);
  };

  const filteredFees = feeStructure.filter(fee => 
    selectedGrade === 'all' || fee.grade_levels.includes(selectedGrade)
  );

  const groupedFees = groupBy === 'category' 
    ? filteredFees.reduce((acc, fee) => {
        if (!acc[fee.category]) {
          acc[fee.category] = [];
        }
        acc[fee.category].push(fee);
        return acc;
      }, {} as Record<string, FeeStructureItem[]>)
    : filteredFees.reduce((acc, fee) => {
        fee.grade_levels.forEach(grade => {
          if (selectedGrade === 'all' || grade === selectedGrade) {
            if (!acc[grade]) {
              acc[grade] = [];
            }
            acc[grade].push(fee);
          }
        });
        return acc;
      }, {} as Record<string, FeeStructureItem[]>);

  const calculateTotal = (fees: FeeStructureItem[]) => {
    const mandatoryFees = fees.filter(fee => fee.is_mandatory);
    const optionalFees = fees.filter(fee => !fee.is_mandatory);
    
    const mandatoryTotal = mandatoryFees.reduce((sum, fee) => sum + fee.amount, 0);
    const optionalTotal = optionalFees.reduce((sum, fee) => sum + fee.amount, 0);
    
    return { mandatoryTotal, optionalTotal, total: mandatoryTotal + optionalTotal };
  };

  if (isLoading) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded mb-4"></div>
          <div className="flex space-x-4 mb-6">
            <div className="h-10 bg-gray-200 rounded w-32"></div>
            <div className="h-10 bg-gray-200 rounded w-32"></div>
          </div>
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 bg-gray-100 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-xl font-semibold mb-6 text-gray-800">
        Fee Structure & Payment Information
      </h3>
      
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div>
          <label htmlFor="grade-filter" className="block text-sm font-medium text-gray-700 mb-2">
            Grade Level:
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
        
        <div>
          <label htmlFor="group-by" className="block text-sm font-medium text-gray-700 mb-2">
            Group By:
          </label>
          <select
            id="group-by"
            value={groupBy}
            onChange={(e) => setGroupBy(e.target.value as 'category' | 'grade')}
            className="border border-gray-300 rounded-md px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="category">Category</option>
            <option value="grade">Grade Level</option>
          </select>
        </div>
      </div>

      {/* Fee Structure Display */}
      <div className="space-y-6">
        {Object.entries(groupedFees).map(([groupKey, fees]) => {
          const totals = calculateTotal(fees);
          
          return (
            <div key={groupKey} className="border border-gray-200 rounded-lg overflow-hidden">
              <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
                <h4 className="font-semibold text-gray-800 capitalize">
                  {groupBy === 'category' ? groupKey : `Grade ${groupKey}`}
                </h4>
              </div>
              
              <div className="divide-y divide-gray-200">
                {fees.map(fee => (
                  <div key={fee.id} className="p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <h5 className="font-medium text-gray-800">{fee.description}</h5>
                          <div className="flex space-x-1">
                            {fee.is_mandatory ? (
                              <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full">
                                Mandatory
                              </span>
                            ) : (
                              <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                                Optional
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="text-sm text-gray-600 space-y-1">
                          <p>Payment Schedule: {fee.payment_schedule}</p>
                          {groupBy === 'category' && (
                            <p>Applicable to: {fee.grade_levels.join(', ')}</p>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-semibold text-gray-800">
                          {formatCurrency(fee.amount, fee.currency)}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Totals */}
              <div className="bg-gray-50 px-4 py-3 border-t border-gray-200">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Mandatory Fees:</span>
                    <span className="font-medium">
                      {formatCurrency(totals.mandatoryTotal, fees[0]?.currency || 'USD')}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Optional Fees:</span>
                    <span className="font-medium">
                      {formatCurrency(totals.optionalTotal, fees[0]?.currency || 'USD')}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-gray-300 pt-2">
                    <span className="font-semibold text-gray-800">Total (if all selected):</span>
                    <span className="font-semibold text-gray-800">
                      {formatCurrency(totals.total, fees[0]?.currency || 'USD')}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredFees.length === 0 && (
        <div className="text-center py-8">
          <p className="text-gray-500">No fee information available for the selected criteria.</p>
        </div>
      )}

      {/* Payment Information */}
      <div className="mt-8 p-4 bg-blue-50 rounded-lg">
        <div className="flex items-start space-x-3">
          <div className="text-blue-500 mt-1">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
          </div>
          <div>
            <h5 className="font-medium text-blue-800 mb-2">Payment Information</h5>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• Payment plans are available for annual fees</li>
              <li>• Early payment discounts may apply</li>
              <li>• Scholarships and financial aid options are available</li>
              <li>• Contact the finance office for payment assistance</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FeeStructure;
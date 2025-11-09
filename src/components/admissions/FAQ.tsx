import React, { useState } from 'react';
import { FAQItem } from '../../types';

interface FAQProps {
  faqs: FAQItem[];
  isLoading?: boolean;
}

const FAQ: React.FC<FAQProps> = ({ faqs, isLoading = false }) => {
  const [expandedFAQ, setExpandedFAQ] = useState<number | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');

  const toggleFAQ = (faqId: number) => {
    setExpandedFAQ(expandedFAQ === faqId ? null : faqId);
  };

  // Get unique categories
  const categories = Array.from(new Set(faqs.map(faq => faq.category))).sort();

  // Filter FAQs based on category and search term
  const filteredFAQs = faqs
    .filter(faq => selectedCategory === 'all' || faq.category === selectedCategory)
    .filter(faq => 
      searchTerm === '' || 
      faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => a.order - b.order);

  // Group FAQs by category for display
  const groupedFAQs = filteredFAQs.reduce((acc, faq) => {
    if (!acc[faq.category]) {
      acc[faq.category] = [];
    }
    acc[faq.category].push(faq);
    return acc;
  }, {} as Record<string, FAQItem[]>);

  if (isLoading) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="animate-pulse" data-testid="loading-skeleton">
          <div className="h-6 bg-gray-200 rounded mb-4"></div>
          <div className="h-10 bg-gray-200 rounded mb-6"></div>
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
        Frequently Asked Questions
      </h3>
      
      {/* Search and Filter Controls */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex-1">
          <label htmlFor="search-faqs" className="block text-sm font-medium text-gray-700 mb-2">
            Search FAQs:
          </label>
          <div className="relative">
            <input
              id="search-faqs"
              type="text"
              placeholder="Search questions and answers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-4 py-2 pl-10 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>
        </div>
        
        <div>
          <label htmlFor="category-filter" className="block text-sm font-medium text-gray-700 mb-2">
            Category:
          </label>
          <select
            id="category-filter"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Categories</option>
            {categories.map(category => (
              <option key={category} value={category}>
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Results Count */}
      <div className="mb-4 text-sm text-gray-600">
        Showing {filteredFAQs.length} of {faqs.length} questions
        {searchTerm && ` for "${searchTerm}"`}
        {selectedCategory !== 'all' && ` in ${selectedCategory}`}
      </div>

      {/* FAQ Display */}
      {selectedCategory === 'all' ? (
        // Group by category when showing all
        <div className="space-y-8">
          {Object.entries(groupedFAQs).map(([category, categoryFAQs]) => (
            <div key={category}>
              <h4 className="text-lg font-semibold text-gray-800 mb-4 pb-2 border-b border-gray-200 capitalize">
                {category} ({categoryFAQs.length})
              </h4>
              <div className="space-y-3">
                {categoryFAQs.map(faq => (
                  <div 
                    key={faq.id}
                    className={`border rounded-lg transition-all duration-300 ${
                      expandedFAQ === faq.id 
                        ? 'border-blue-500 shadow-md' 
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <button
                      onClick={() => toggleFAQ(faq.id)}
                      className="w-full p-4 text-left flex items-center justify-between hover:bg-gray-50 transition-colors"
                    >
                      <h5 className="font-medium text-gray-800 pr-4">{faq.question}</h5>
                      <svg 
                        className={`w-5 h-5 text-gray-400 transition-transform flex-shrink-0 ${
                          expandedFAQ === faq.id ? 'rotate-180' : ''
                        }`}
                        fill="none" 
                        stroke="currentColor" 
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                    
                    {expandedFAQ === faq.id && (
                      <div className="px-4 pb-4 border-t border-gray-100">
                        <div className="mt-4 text-gray-600 leading-relaxed">
                          {faq.answer.split('\n').map((paragraph, index) => (
                            <p key={index} className={index > 0 ? 'mt-3' : ''}>
                              {paragraph}
                            </p>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        // Simple list when filtering by category
        <div className="space-y-3">
          {filteredFAQs.map(faq => (
            <div 
              key={faq.id}
              className={`border rounded-lg transition-all duration-300 ${
                expandedFAQ === faq.id 
                  ? 'border-blue-500 shadow-md' 
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <button
                onClick={() => toggleFAQ(faq.id)}
                className="w-full p-4 text-left flex items-center justify-between hover:bg-gray-50 transition-colors"
              >
                <h5 className="font-medium text-gray-800 pr-4">{faq.question}</h5>
                <svg 
                  className={`w-5 h-5 text-gray-400 transition-transform flex-shrink-0 ${
                    expandedFAQ === faq.id ? 'rotate-180' : ''
                  }`}
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              
              {expandedFAQ === faq.id && (
                <div className="px-4 pb-4 border-t border-gray-100">
                  <div className="mt-4 text-gray-600 leading-relaxed">
                    {faq.answer.split('\n').map((paragraph, index) => (
                      <p key={index} className={index > 0 ? 'mt-3' : ''}>
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {filteredFAQs.length === 0 && (
        <div className="text-center py-8">
          <div className="text-gray-400 mb-4">
            <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
          </div>
          <p className="text-gray-500 mb-2">No FAQs found matching your criteria.</p>
          <p className="text-sm text-gray-400">
            Try adjusting your search terms or selecting a different category.
          </p>
        </div>
      )}

      {/* Contact Information */}
      <div className="mt-8 p-4 bg-gray-50 rounded-lg">
        <div className="flex items-start space-x-3">
          <div className="text-gray-500 mt-1">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
            </svg>
          </div>
          <div>
            <h5 className="font-medium text-gray-800 mb-1">Still have questions?</h5>
            <p className="text-sm text-gray-600">
              Contact our admissions office at{' '}
              <a href="mailto:admissions@school.edu" className="text-blue-600 hover:text-blue-800">
                admissions@school.edu
              </a>{' '}
              or call{' '}
              <a href="tel:+1234567890" className="text-blue-600 hover:text-blue-800">
                (123) 456-7890
              </a>{' '}
              for personalized assistance.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FAQ;
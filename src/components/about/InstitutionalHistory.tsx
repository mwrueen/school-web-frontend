import React from 'react';

interface InstitutionalHistoryProps {
  history: string;
}

const InstitutionalHistory: React.FC<InstitutionalHistoryProps> = ({ history }) => {
  return (
    <section className="mb-12">
      <div className="bg-white rounded-lg shadow-md p-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">Our History</h2>
        <div className="prose prose-lg max-w-none">
          <p className="text-gray-700 leading-relaxed text-lg">
            {history}
          </p>
        </div>
      </div>
    </section>
  );
};

export default InstitutionalHistory;
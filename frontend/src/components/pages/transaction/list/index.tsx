import React from 'react';
import TransactionGrid from '../grid';

const TransactionList: React.FC = () => {
  return (
    <div className="bg-white shadow overflow-hidden sm:rounded-lg mt-8">
      <div className="px-4 py-5 sm:px-6">
        <h3 className="text-lg leading-6 font-medium text-gray-900">Recent Transactions</h3>
      </div>
      <div className="border-t border-gray-200">
        <TransactionGrid />
      </div>
    </div>
  );
};

export default React.memo(TransactionList);

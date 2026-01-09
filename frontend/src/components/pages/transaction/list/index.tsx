import React, { useCallback, useEffect, useState } from 'react';
import { GetTransactionsResponse, Transaction } from '../types';
import TransactionGrid from '../grid';
import { FetchOptions } from '../../../shared/grid/types';
import Loading from '../../../shared/loading';

const TransactionList: React.FC = () => {
  const [totalItems, setTotalItems] = useState<number>(0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTransactions = useCallback(
    async (options: FetchOptions = {}, signal: AbortSignal = new AbortController().signal) => {
      try {
        setLoading(true);
        const backendUrl = import.meta.env.VITE_BACKEND_URL;
        const response = await fetch(
          `${backendUrl}/api/v1/transactions/grid?page=${options.page || 1}&size=${
            options.size || 10
          }&sort_by=${options.sort_by || 'date'}&sort_order=${options.sort_order || 'desc'}`,
          { signal }
        );
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const { items, total }: GetTransactionsResponse = await response.json();
        setTransactions(items);
        setTotalItems(total);
      } catch (e: unknown) {
        if (e instanceof Error && e.name !== 'AbortError') {
          setError(e.message || 'An error occurred');
        }
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    const controller = new AbortController();
    const signal = controller.signal;

    fetchTransactions({}, signal);

    return () => controller.abort();
  }, [fetchTransactions]);

  if (error) {
    return <div className="text-red-500">Error: {error}</div>;
  }

  return (
    <>
      {loading && (
        <div className="text-gray-700">
          <Loading />
        </div>
      )}
      <div className="bg-white shadow overflow-hidden sm:rounded-lg mt-8">
        <div className="px-4 py-5 sm:px-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900">Recent Transactions</h3>
        </div>
        <div className="border-t border-gray-200">
          <TransactionGrid
            transactions={transactions}
            totalItems={totalItems}
            source={fetchTransactions}
          />
        </div>
      </div>
    </>
  );
};

export default TransactionList;

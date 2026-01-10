import React from 'react';
import DataGrid from '../../../shared/grid';
import { GRID_COLUMNS } from './constants';
import { useDataGrid } from '../../../../hooks/useDataGrid';
import { Transaction } from '../types';

export default function TransactionGrid() {
  const backendUrl = import.meta.env.VITE_BACKEND_URL;

  const {
    data: transactions,
    total,
    page,
    pageSize,
    sortBy,
    sortOrder,
    loading,
    error,
    setPage,
    setSort,
  } = useDataGrid<Transaction>({
    apiEndpoint: `${backendUrl}/api/v1/transactions/grid`,
    initialSortBy: 'date',
    initialSortOrder: 'desc',
    initialPageSize: 10,
    apiStructure: { data: 'items', total: 'total' },
  });

  if (error) {
    return <div className="text-red-500">Error: {error}</div>;
  }

  return (
    <DataGrid
      columns={GRID_COLUMNS}
      data={transactions}
      total={total}
      page={page}
      pageSize={pageSize}
      sortBy={sortBy}
      sortOrder={sortOrder}
      loading={loading}
      error={error}
      emptyText="No transactions found."
      onPageChange={setPage}
      onSortChange={setSort}
    />
  );
}

import React from 'react';
import { Column } from './types';
import Loading from '../loading';

interface DataGridProps<T> {
  columns: Column<T>[];
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  loading?: boolean;
  error?: string | null;
  emptyText?: string;
  onPageChange: (page: number) => void;
  onSortChange: (column: string) => void;
}

export default function DataGrid<T>({
  columns,
  data,
  total,
  page,
  pageSize,
  sortBy,
  sortOrder,
  loading = false,
  error = null,
  emptyText = 'No data found.',
  onPageChange,
  onSortChange,
}: DataGridProps<T>) {
  const handleSort = (accessor: string, enableSort: boolean = true) => {
    if (enableSort) {
      onSortChange(accessor);
    }
  };

  const handlePageChange = (newPage: number) => {
    const maxPage = Math.ceil(total / pageSize);
    if (newPage < 1 || (maxPage > 0 && newPage > maxPage)) return;
    onPageChange(newPage);
  };

  if (error) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded">
        <p className="text-red-600">Error: {error}</p>
      </div>
    );
  }

  return (
    <>
      <div className="relative">
        {loading && <Loading />}
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              {columns.map(({ accessor, label, enableSort = true }: Column<T>) => (
                <th
                  key={String(accessor)}
                  scope="col"
                  onClick={() => handleSort(String(accessor), enableSort)}
                  className={`px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-[15%] ${
                    enableSort ? 'cursor-pointer hover:bg-gray-100' : ''
                  }`}
                >
                  {label} {sortBy === String(accessor) ? (sortOrder === 'asc' ? '▲' : '▼') : ''}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {data.map((row: T, index: number) => (
              <tr key={index} className={`${index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}`}>
                {columns.map(({ accessor, render }: Column<T>) => (
                  <td key={String(accessor)} className="px-6 py-4 whitespace-nowrap text-center">
                    {render ? render(row) : (row[accessor as keyof T] as React.ReactNode) || ''}
                  </td>
                ))}
              </tr>
            ))}
            {data.length === 0 && !loading && (
              <tr>
                <td colSpan={columns.length} className="px-6 py-4 text-center text-gray-500">
                  {emptyText}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="flex justify-end items-center gap-2 mt-4 p-4 bg-gray-50">
        <button
          className={`${
            page === 1
              ? 'bg-gray-300 cursor-not-allowed'
              : 'bg-blue-500 hover:bg-blue-700 cursor-pointer'
          } text-white font-bold py-1 px-3 rounded`}
          onClick={() => handlePageChange(page - 1)}
          disabled={page === 1 || loading}
        >
          Prev
        </button>
        <p className="px-3 font-bold bg-white border border-gray-200">{page}</p>
        <button
          className={`${
            total <= page * pageSize
              ? 'bg-gray-300 cursor-not-allowed'
              : 'bg-blue-500 hover:bg-blue-700 cursor-pointer'
          } text-white font-bold py-1 px-3 rounded`}
          onClick={() => handlePageChange(page + 1)}
          disabled={total <= page * pageSize || loading}
        >
          Next
        </button>
      </div>
    </>
  );
}

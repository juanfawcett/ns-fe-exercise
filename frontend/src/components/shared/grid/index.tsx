import React, { ReactNode, useCallback } from 'react';
import { Column, props, SortOrder } from './types';

export default function DataGrid<T>({ columns, rows, source, totalItems, emptyText }: props<T>) {
  const [page, setPage] = React.useState<number>(1);
  const [sortAccesor, setSortAccessor] = React.useState<string>('');
  const [sortOrder, setSortOrder] = React.useState<SortOrder>('desc');

  const handleSort = useCallback(
    (accessor: string) => {
      const newSortOrder: SortOrder = sortOrder === 'asc' ? 'desc' : 'asc';
      setSortOrder(newSortOrder);
      setSortAccessor(accessor);
      source({ sort_by: accessor, sort_order: newSortOrder, page });
    },
    [sortOrder, source, page]
  );

  const handlePageChange = useCallback(
    (newPage: number) => {
      if (totalItems <= newPage - 1 * 10 || newPage < 1) return;
      setPage(newPage);
      source({ sort_by: sortAccesor, sort_order: sortOrder, page: newPage });
    },
    [sortAccesor, sortOrder, source, totalItems]
  );

  return (
    <>
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            {columns.map(({ accessor, label, enableSort = true }: Column<T>) => (
              <th
                key={accessor}
                scope="col"
                onClick={() => enableSort && handleSort(accessor)}
                className={`px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-[15%] ${
                  enableSort ? 'cursor-pointer' : ''
                }`}
              >
                {label} {sortAccesor === accessor ? (sortOrder === 'asc' ? '▲' : '▼') : ''}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {rows.map((row: T, index: number) => (
            <tr key={index} className={`${index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}`}>
              {columns.map(({ accessor, render }: Column<T>) => (
                <td key={accessor} className="px-6 py-4 whitespace-nowrap text-center">
                  {render ? render(row) : (row[accessor as keyof T] as ReactNode) || ''}
                </td>
              ))}
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="px-6 py-4 text-center text-gray-500">
                {emptyText || 'No data found.'}
              </td>
            </tr>
          )}
        </tbody>
      </table>
      <div className="flex justify-end items-center gap-2 mt-4 p-4 bg-gray-50">
        <button
          className={`${
            page === 1
              ? 'bg-gray-300 cursor-not-allowed'
              : 'bg-blue-500 hover:bg-blue-700 cursor-pointer'
          } text-white font-bold py-1 px-3 rounded`}
          onClick={() => handlePageChange(page - 1)}
          disabled={page === 1}
        >
          Prev
        </button>
        <p className="px-3 font-bold bg-white border border-gray-200">{page}</p>
        <button
          className={`${
            totalItems <= page * 10
              ? 'bg-gray-300 cursor-not-allowed'
              : 'bg-blue-500 hover:bg-blue-700 cursor-pointer'
          } text-white font-bold py-1 px-3 rounded`}
          onClick={() => handlePageChange(page + 1)}
          disabled={totalItems <= page * 10}
        >
          Next
        </button>
      </div>
    </>
  );
}

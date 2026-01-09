import { ReactNode } from 'react';

export interface Column<T> {
  accessor: string;
  label: string;
  enableSort?: boolean;
  render?: (row: T) => ReactNode;
}

export type SortOrder = 'asc' | 'desc';

export interface FetchOptions {
  page?: number;
  size?: number;
  sort_by?: string;
  sort_order?: SortOrder;
}

export interface props<T> {
  columns: Column<T>[];
  rows: T[];
  totalItems: number;
  source: (options: FetchOptions) => void;
  emptyText?: string;
}

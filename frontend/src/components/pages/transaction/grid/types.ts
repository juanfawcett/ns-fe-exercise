export interface props<T> {
  transactions: T[];
  total: number;
  page: number;
  pageSize: number;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  loading: boolean;
  error: string | null;
  onPageChange: (page: number) => void;
  onSortChange: (column: string) => void;
}

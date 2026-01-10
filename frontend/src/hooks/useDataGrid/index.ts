import { useState, useCallback, useEffect, useRef } from 'react';

export type SortOrder = 'asc' | 'desc';

export interface GridState {
  page: number;
  pageSize: number;
  sortBy: string;
  sortOrder: SortOrder;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface UseDataGridOptions {
  apiEndpoint: string;
  initialPage?: number;
  initialPageSize?: number;
  initialSortBy?: string;
  initialSortOrder?: SortOrder;
  apiStructure?: { data: string; total: string };
}

export interface UseDataGridReturn<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  sortBy: string;
  sortOrder: SortOrder;
  loading: boolean;
  error: string | null;
  setPage: (page: number) => void;
  setSort: (column: string, order?: SortOrder) => void;
  setPageSize: (size: number) => void;
  refresh: () => void;
}

export function useDataGrid<T>({
  apiEndpoint,
  initialPage = 1,
  initialPageSize = 10,
  initialSortBy = '',
  initialSortOrder = 'desc',
  apiStructure = { data: 'data', total: 'total' },
}: UseDataGridOptions): UseDataGridReturn<T> {
  const [data, setData] = useState<T[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [page, setPageState] = useState<number>(initialPage);
  const [pageSize, setPageSizeState] = useState<number>(initialPageSize);
  const [sortBy, setSortBy] = useState<string>(initialSortBy);
  const [sortOrder, setSortOrder] = useState<SortOrder>(initialSortOrder);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchingRef = useRef<boolean>(false);

  const fetchData = useCallback(
    async (customParams: Record<string, unknown> = {}) => {
      setLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams({
          page: String(page),
          page_size: String(pageSize),
          ...(sortBy && { sort_by: sortBy }),
          ...(sortOrder && { sort_order: sortOrder }),
          ...customParams,
        });

        const response = await fetch(`${apiEndpoint}?${params.toString()}`);

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const rawData = await response.json();

        setData(rawData[apiStructure.data]);
        setTotal(rawData[apiStructure.total]);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'An error occurred';
        setError(errorMessage);
        console.error('useDataGrid fetch error:', err);
      } finally {
        setLoading(false);
      }
    },
    [page, pageSize, sortBy, sortOrder, apiEndpoint, apiStructure]
  );

  const setPage = useCallback(
    (newPage: number) => {
      if (newPage < 1) return;
      const maxPage = Math.ceil(total / pageSize);
      if (maxPage > 0 && newPage > maxPage) return;

      setPageState(newPage);
    },
    [total, pageSize]
  );

  const setSort = useCallback(
    (column: string, order?: SortOrder) => {
      if (column === sortBy && !order) {
        setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
      } else {
        setSortBy(column);
        setSortOrder(order || 'asc');
      }
      setPageState(1);
    },
    [sortBy, sortOrder]
  );

  const setPageSize = useCallback((size: number) => {
    if (size < 1) return;
    setPageSizeState(size);
    setPageState(1);
  }, []);

  const refresh = useCallback(
    (customParams: Record<string, unknown> = {}) => fetchData(customParams),
    [fetchData]
  );

  useEffect(() => {
    if (fetchingRef.current) return;
    fetchingRef.current = true;
    refresh().finally(() => {
      setTimeout(() => (fetchingRef.current = false), 500);
    });
  }, [refresh]);

  return {
    data,
    total,
    page,
    pageSize,
    sortBy,
    sortOrder,
    loading,
    error,
    setPage,
    setSort,
    setPageSize,
    refresh,
  };
}

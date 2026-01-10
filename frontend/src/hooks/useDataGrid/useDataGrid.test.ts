import { renderHook, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useDataGrid } from './index';

interface MockItem {
  id: number;
  name: string;
}

describe('useDataGrid', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
  });

  it('should initialize with default values', async () => {
    const mockResponse = {
      data: [],
      total: 0,
    };

    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    } as Response);

    const { result } = renderHook(() =>
      useDataGrid<MockItem>({
        apiEndpoint: 'http://localhost:8000/api/test',
      })
    );

    expect(result.current.page).toBe(1);
    expect(result.current.pageSize).toBe(10);
    expect(result.current.sortOrder).toBe('desc');
    expect(result.current.loading).toBe(true);

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.data).toEqual([]);
    expect(result.current.total).toBe(0);
  });

  it('should fetch and display data', async () => {
    const mockData = [
      { id: 1, name: 'Item 1' },
      { id: 2, name: 'Item 2' },
    ];

    const mockResponse = {
      data: mockData,
      total: 2,
    };

    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    } as Response);

    const { result } = renderHook(() =>
      useDataGrid<MockItem>({
        apiEndpoint: 'http://localhost:8000/api/test',
      })
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.data).toEqual(mockData);
    expect(result.current.total).toBe(2);
    expect(fetch).toHaveBeenCalledWith(expect.stringContaining('page=1&page_size=10'));
  });

  it('should handle page changes', async () => {
    const mockResponse = {
      data: [
        { id: 1, name: 'Item 1' },
        { id: 2, name: 'Item 2' },
        { id: 3, name: 'Item 3' },
        { id: 4, name: 'Item 4' },
        { id: 5, name: 'Item 5' },
        { id: 6, name: 'Item 6' },
        { id: 7, name: 'Item 7' },
        { id: 8, name: 'Item 8' },
        { id: 9, name: 'Item 9' },
        { id: 10, name: 'Item 10' },
      ],
      total: 20,
    };

    vi.mocked(fetch)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      } as Response);

    const { result } = renderHook(() =>
      useDataGrid<MockItem>({
        apiEndpoint: 'http://localhost:8000/api/test',
      })
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.page).toBe(1);

    result.current.setPage(2);

    await waitFor(() => {
      expect(result.current.page).toBe(2);
    });
  });
});

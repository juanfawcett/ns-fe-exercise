# useDataGrid Hook

A custom React hook for managing data grid state with built-in pagination, sorting, and data fetching capabilities.

## Overview

`useDataGrid` is a powerful hook that simplifies the implementation of data grids by handling common concerns such as pagination, sorting, API calls, loading states, and error handling. It's designed to work with RESTful APIs and provides a clean interface for controlling grid behavior.

## Features

- **Automatic Data Fetching**: Fetches data from API endpoints automatically
- **Pagination Support**: Built-in pagination with page size control
- **Sorting Capabilities**: Column-based sorting with ascending/descending order
- **Loading States**: Manages loading state during data fetching
- **Error Handling**: Captures and exposes fetch errors
- **Flexible API Structure**: Configurable data structure mapping
- **Refresh Capability**: Manual data refresh with custom parameters
- **Debounced Fetching**: Prevents duplicate requests with ref-based control

## Installation

```typescript
import { useDataGrid } from './hooks/useDataGrid';
```

## API Reference

### Parameters

```typescript
interface UseDataGridOptions {
  apiEndpoint: string; // Required: API endpoint URL
  initialPage?: number; // Optional: Starting page (default: 1)
  initialPageSize?: number; // Optional: Items per page (default: 10)
  initialSortBy?: string; // Optional: Initial sort column (default: '')
  initialSortOrder?: SortOrder; // Optional: Initial sort order (default: 'desc')
  apiStructure?: {
    // Optional: API response structure mapping
    data: string; // Path to data array (default: 'data')
    total: string; // Path to total count (default: 'total')
  };
}
```

### Return Values

```typescript
interface UseDataGridReturn<T> {
  data: T[]; // Current page data
  total: number; // Total number of items
  page: number; // Current page number
  pageSize: number; // Current page size
  sortBy: string; // Current sort column
  sortOrder: SortOrder; // Current sort order ('asc' | 'desc')
  loading: boolean; // Loading state
  error: string | null; // Error message if any
  setPage: (page: number) => void; // Update current page
  setSort: (column: string, order?: SortOrder) => void; // Update sorting
  setPageSize: (size: number) => void; // Update page size
  refresh: () => void; // Manually refresh data
}
```

## Usage Examples

### Basic Usage

```typescript
import { useDataGrid } from './hooks/useDataGrid';

interface Transaction {
  id: number;
  description: string;
  amount: number;
  date: string;
}

function TransactionList() {
  const { data, total, page, pageSize, loading, error, setPage, setSort } =
    useDataGrid<Transaction>({
      apiEndpoint: 'http://localhost:8000/api/v1/transactions',
    });

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      <h2>Transactions ({total} total)</h2>
      <table>
        <thead>
          <tr>
            <th onClick={() => setSort('description')}>Description</th>
            <th onClick={() => setSort('amount')}>Amount</th>
            <th onClick={() => setSort('date')}>Date</th>
          </tr>
        </thead>
        <tbody>
          {data.map((transaction) => (
            <tr key={transaction.id}>
              <td>{transaction.description}</td>
              <td>${transaction.amount}</td>
              <td>{transaction.date}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div>
        <button onClick={() => setPage(page - 1)} disabled={page === 1}>
          Previous
        </button>
        <span>Page {page}</span>
        <button onClick={() => setPage(page + 1)} disabled={page >= Math.ceil(total / pageSize)}>
          Next
        </button>
      </div>
    </div>
  );
}
```

### Advanced Usage with Custom Configuration

```typescript
function AdvancedGrid() {
  const {
    data,
    total,
    page,
    pageSize,
    sortBy,
    sortOrder,
    loading,
    setPage,
    setSort,
    setPageSize,
    refresh,
  } = useDataGrid<Transaction>({
    apiEndpoint: 'http://localhost:8000/api/v1/transactions',
    initialPage: 1,
    initialPageSize: 25,
    initialSortBy: 'date',
    initialSortOrder: 'desc',
    apiStructure: {
      data: 'transactions', // Custom response structure
      total: 'totalCount',
    },
  });

  return (
    <div>
      {/* Page size selector */}
      <select value={pageSize} onChange={(e) => setPageSize(Number(e.target.value))}>
        <option value="10">10 per page</option>
        <option value="25">25 per page</option>
        <option value="50">50 per page</option>
      </select>

      {/* Refresh button */}
      <button onClick={() => refresh()}>Refresh</button>

      {/* Data grid */}
      <DataTable data={data} sortBy={sortBy} sortOrder={sortOrder} onSort={setSort} />

      {/* Pagination */}
      <Pagination
        currentPage={page}
        totalPages={Math.ceil(total / pageSize)}
        onPageChange={setPage}
      />
    </div>
  );
}
```

### With Custom API Parameters

```typescript
function FilterableGrid() {
  const [filters, setFilters] = useState({
    category: '',
    minAmount: '',
  });

  const { data, loading, refresh } = useDataGrid<Transaction>({
    apiEndpoint: 'http://localhost:8000/api/v1/transactions',
  });

  const applyFilters = () => {
    refresh({
      category: filters.category,
      min_amount: filters.minAmount,
    });
  };

  return (
    <div>
      <input
        placeholder="Category"
        value={filters.category}
        onChange={(e) => setFilters({ ...filters, category: e.target.value })}
      />
      <input
        placeholder="Min Amount"
        value={filters.minAmount}
        onChange={(e) => setFilters({ ...filters, minAmount: e.target.value })}
      />
      <button onClick={applyFilters}>Apply Filters</button>

      {loading ? <LoadingSpinner /> : <DataTable data={data} />}
    </div>
  );
}
```

### Controlled Sorting

```typescript
function SortableGrid() {
  const { data, sortBy, sortOrder, setSort } = useDataGrid<Transaction>({
    apiEndpoint: '/api/transactions',
    initialSortBy: 'date',
    initialSortOrder: 'desc',
  });

  const handleSort = (column: string) => {
    // Toggle sort order if clicking the same column
    if (column === sortBy) {
      setSort(column); // Will toggle asc/desc
    } else {
      setSort(column, 'asc'); // New column starts with asc
    }
  };

  return (
    <table>
      <thead>
        <tr>
          <th onClick={() => handleSort('date')}>
            Date {sortBy === 'date' && (sortOrder === 'asc' ? '↑' : '↓')}
          </th>
          <th onClick={() => handleSort('amount')}>
            Amount {sortBy === 'amount' && (sortOrder === 'asc' ? '↑' : '↓')}
          </th>
        </tr>
      </thead>
      <tbody>
        {data.map((item) => (
          <tr key={item.id}>
            <td>{item.date}</td>
            <td>{item.amount}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
```

## API Requirements

The hook expects the API endpoint to accept the following query parameters:

- `page`: Current page number (1-indexed)
- `page_size`: Number of items per page
- `sort_by`: Column name to sort by (optional)
- `sort_order`: Sort order, either 'asc' or 'desc' (optional)

### Expected API Response Format

Default format:

```json
{
  "data": [...],
  "total": 100
}
```

Custom format (configurable via `apiStructure`):

```json
{
  "transactions": [...],
  "totalCount": 100
}
```

## Notes

- Page numbers are 1-indexed
- The hook automatically prevents duplicate concurrent requests
- Changing page size resets to page 1
- Changing sort order resets to page 1
- The hook includes a 500ms debounce to prevent rapid successive fetches

## Error Handling

```typescript
const { data, error, loading } = useDataGrid({
  apiEndpoint: '/api/data',
});

if (loading) {
  return <LoadingSpinner />;
}

if (error) {
  return (
    <div className="error">
      <h3>Failed to load data</h3>
      <p>{error}</p>
      <button onClick={() => refresh()}>Retry</button>
    </div>
  );
}

return <DataDisplay data={data} />;
```

## TypeScript Support

The hook is fully typed and supports generic types for your data models:

```typescript
interface User {
  id: number;
  name: string;
  email: string;
}

const userGrid = useDataGrid<User>({
  apiEndpoint: '/api/users',
});

// userGrid.data is typed as User[]
```

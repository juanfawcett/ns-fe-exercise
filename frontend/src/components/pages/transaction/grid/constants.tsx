import { Column } from '../../../shared/grid/types';
import { Transaction } from '../types';

export const GRID_COLUMNS: Column<Transaction>[] = [
  {
    accessor: 'date',
    label: 'Date',
    render: (row: Transaction) => new Date(row.date).toLocaleDateString(),
  },
  {
    accessor: 'type',
    label: 'Type',
    render: (row: Transaction) => (
      <span
        className={`px-2 inline-flex justify-center text-center text-xs leading-5 font-semibold rounded-full ${
          row.type === 'credit' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
        }`}
      >
        {row.type}
      </span>
    ),
  },
  {
    accessor: 'category',
    label: 'Category',
    enableSort: false,
    render: (row: Transaction) => row.category.name,
  },
  { accessor: 'description', label: 'Description' },
  {
    accessor: 'amount',
    label: 'Amount',
    render: (row: Transaction) => `$${parseInt(row.amount).toFixed(2)}`,
  },
  {
    accessor: 'tags',
    label: 'Tags',
    enableSort: false,
    render: (row: Transaction) => (
      <ul className="flex gap-1">
        {row.tags.map(({ id, name }) => (
          <li
            className={`px-2 inline-flex justify-center text-center text-xs leading-5 font-semibold rounded-full bg-gray-200`}
            key={id}
          >
            {name}
          </li>
        ))}
      </ul>
    ),
  },
];

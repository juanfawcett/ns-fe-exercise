import React from 'react';
import DataGrid from '../../../shared/grid';
import { GRID_COLUMNS } from './constants';
import { props } from './types';

export default function TransactionGrid({ transactions, totalItems, source }: props) {
  return (
    <DataGrid
      columns={GRID_COLUMNS}
      rows={transactions}
      totalItems={totalItems}
      source={source}
      emptyText="No transactions found."
    />
  );
}

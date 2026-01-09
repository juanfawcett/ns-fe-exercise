import { FetchOptions } from '../../../shared/grid/types';
import { Transaction } from '../types';

export interface props {
  transactions: Transaction[];
  totalItems: number;
  source: (options: FetchOptions) => void;
}

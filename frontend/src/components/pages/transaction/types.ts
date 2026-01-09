export interface Transaction {
  id: number;
  description: string;
  amount: string;
  type: string;
  category: {
    id: number;
    name: string;
  };
  date: string;
  user_id: number;
  tags: { id: number; name: string }[];
}

export interface GetTransactionsResponse {
  items: Transaction[];
  total: number;
}

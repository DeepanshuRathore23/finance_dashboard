export type Role = "viewer" | "admin";

export type TransactionCategory =
  | "Food & Dining"
  | "Transport"
  | "Shopping"
  | "Entertainment"
  | "Health"
  | "Housing"
  | "Utilities"
  | "Salary"
  | "Freelance"
  | "Investment"
  | "Education"
  | "Travel"
  | "Other";

export type TransactionType = "income" | "expense";

export interface Transaction {
  id: string;
  date: string;
  amount: number;
  category: TransactionCategory;
  type: TransactionType;
  description: string;
  merchant: string;
}

export interface MonthlyData {
  month: string;
  income: number;
  expenses: number;
  balance: number;
}

export interface CategoryData {
  category: TransactionCategory;
  amount: number;
  count: number;
  percentage: number;
  color: string;
}

export interface AppFilters {
  search: string;
  type: TransactionType | "all";
  category: TransactionCategory | "all";
  dateFrom: string;
  dateTo: string;
  sortBy: "date" | "amount";
  sortOrder: "asc" | "desc";
}

export interface AppState {
  transactions: Transaction[];
  role: Role;
  theme: "light" | "dark";
  filters: AppFilters;
}

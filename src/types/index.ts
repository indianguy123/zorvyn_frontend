export interface User {
  id: string;
  email: string;
  name: string;
  role: 'viewer' | 'analyst' | 'admin';
  status: 'active' | 'inactive';
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  token: string;
  user: {
    id: string;
    email: string;
    name: string;
    role: 'viewer' | 'analyst' | 'admin';
  };
}

export interface FinancialRecord {
  id: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  date: string;
  notes: string | null;
  documentUrl: string | null;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  creator?: {
    id: string;
    name: string;
    email: string;
  };
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: Pagination;
}

export interface SummaryData {
  totalIncome: number;
  totalExpenses: number;
  netBalance: number;
  recordCount: number;
}

export interface CategoryBreakdown {
  category: string;
  type: string;
  total: number;
  count: number;
}

export interface TrendDataPoint {
  period: string;
  income: number;
  expense: number;
  net: number;
}

export interface RecentActivity {
  id: string;
  amount: number;
  type: string;
  category: string;
  date: string;
  notes: string | null;
  createdAt: string;
  creator: {
    name: string;
    email: string;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  errors?: Record<string, string[]> | null;
}

import api from './axios';
import { ApiResponse, SummaryData, CategoryBreakdown, TrendDataPoint, RecentActivity } from '../types';

export const getSummaryApi = async (params?: {
  dateFrom?: string;
  dateTo?: string;
}): Promise<ApiResponse<SummaryData>> => {
  const response = await api.get('/dashboard/summary', { params });
  return response.data;
};

export const getCategoryBreakdownApi = async (params?: {
  dateFrom?: string;
  dateTo?: string;
}): Promise<ApiResponse<CategoryBreakdown[]>> => {
  const response = await api.get('/dashboard/category-breakdown', { params });
  return response.data;
};

export const getTrendsApi = async (params?: {
  period?: 'weekly' | 'monthly';
  dateFrom?: string;
  dateTo?: string;
}): Promise<ApiResponse<TrendDataPoint[]>> => {
  const response = await api.get('/dashboard/trends', { params });
  return response.data;
};

export const getRecentActivityApi = async (params?: {
  limit?: number;
}): Promise<ApiResponse<RecentActivity[]>> => {
  const response = await api.get('/dashboard/recent-activity', { params });
  return response.data;
};

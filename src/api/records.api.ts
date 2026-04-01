import api from './axios';
import { ApiResponse, FinancialRecord, PaginatedResponse } from '../types';

export const listRecordsApi = async (params: {
  page?: number;
  limit?: number;
  type?: string;
  category?: string;
  dateFrom?: string;
  dateTo?: string;
}): Promise<ApiResponse<PaginatedResponse<FinancialRecord>>> => {
  const response = await api.get('/records', { params });
  return response.data;
};

export const getRecordApi = async (id: string): Promise<ApiResponse<FinancialRecord>> => {
  const response = await api.get(`/records/${id}`);
  return response.data;
};

export const createRecordApi = async (formData: FormData): Promise<ApiResponse<FinancialRecord>> => {
  const response = await api.post('/records', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

export const updateRecordApi = async (
  id: string,
  formData: FormData
): Promise<ApiResponse<FinancialRecord>> => {
  const response = await api.patch(`/records/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

export const deleteRecordApi = async (id: string): Promise<ApiResponse<FinancialRecord>> => {
  const response = await api.delete(`/records/${id}`);
  return response.data;
};

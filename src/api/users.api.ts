import api from './axios';
import { ApiResponse, User, PaginatedResponse } from '../types';

export const listUsersApi = async (params: {
  page?: number;
  limit?: number;
  role?: string;
  status?: string;
  search?: string;
}): Promise<ApiResponse<PaginatedResponse<User>>> => {
  const response = await api.get('/users', { params });
  return response.data;
};

export const getUserApi = async (id: string): Promise<ApiResponse<User>> => {
  const response = await api.get(`/users/${id}`);
  return response.data;
};

export const updateUserApi = async (
  id: string,
  data: { role?: string; status?: string }
): Promise<ApiResponse<User>> => {
  const response = await api.patch(`/users/${id}`, data);
  return response.data;
};

export const deactivateUserApi = async (id: string): Promise<ApiResponse<User>> => {
  const response = await api.patch(`/users/${id}/deactivate`);
  return response.data;
};

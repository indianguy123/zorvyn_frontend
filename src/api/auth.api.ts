import api from './axios';
import { ApiResponse, AuthResponse } from '../types';

export const loginApi = async (email: string, password: string): Promise<ApiResponse<AuthResponse>> => {
  const response = await api.post('/auth/login', { email, password });
  return response.data;
};

export const registerApi = async (
  email: string,
  password: string,
  name: string,
  role: string = 'viewer'
): Promise<ApiResponse<AuthResponse>> => {
  const response = await api.post('/auth/register', { email, password, name, role });
  return response.data;
};

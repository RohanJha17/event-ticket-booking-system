import { apiClient } from './client';
import { AuthResponse, UserRole } from '../types';

export async function registerUser(payload: {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
}): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>('/auth/register', payload);
  return data;
}

export async function loginUser(payload: {
  email: string;
  password: string;
}): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>('/auth/login', payload);
  return data;
}

export async function changePassword(payload: {
  currentPassword: string;
  newPassword: string;
}): Promise<{ message: string }> {
  const { data } = await apiClient.put<{ message: string }>(
    '/auth/password',
    payload
  );
  return data;
}

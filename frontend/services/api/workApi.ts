/**
 * Work/Task management API service
 */

import { API_BASE_URL } from '@/constants/config';
import axios, { AxiosError } from 'axios';

export interface Work {
  id: string;
  title: string;
  description?: string;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  assignedTo: string;
  assignedBy: string;
  caseId?: string;
  dueDate?: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

const api = axios.create({
  baseURL: `${API_BASE_URL}/work`,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 5000, // 5 second timeout
});

// Helper function to handle API errors
const handleApiError = (error: AxiosError | any): never => {
  if (error.code === 'ECONNABORTED' || error.message === 'Network Error') {
    throw new Error(
      'Unable to connect to the server. Please check your internet connection or contact support.'
    );
  }
  if (error.response?.status === 404) {
    throw new Error('Work item not found');
  }
  if (error.response?.status === 500) {
    throw new Error('Server error. Please try again later.');
  }
  throw error.response?.data?.message || error.message || 'An error occurred while loading work';
};

export const workApi = {
  // Get all work items
  getAll: async (): Promise<Work[]> => {
    try {
      const response = await api.get('/');
      return response.data || [];
    } catch (error: any) {
      return handleApiError(error as any);
    }
  },

  // Get work by ID
  getById: async (id: string): Promise<Work> => {
    try {
      const response = await api.get(`/${id}`);
      return response.data;
    } catch (error: any) {
      return handleApiError(error as any);
    }
  },

  // Get work by user ID
  getByUserId: async (userId: string): Promise<Work[]> => {
    try {
      const response = await api.get(`/user/${userId}`);
      return response.data || [];
    } catch (error: any) {
      return handleApiError(error as any);
    }
  },

  // Get work by case ID
  getByCaseId: async (caseId: string): Promise<Work[]> => {
    try {
      const response = await api.get(`/case/${caseId}`);
      return response.data || [];
    } catch (error: any) {
      return handleApiError(error as any);
    }
  },

  // Create a new work item
  create: async (data: Omit<Work, 'id' | 'createdAt' | 'updatedAt'>): Promise<Work> => {
    try {
      const response = await api.post('/', data);
      return response.data;
    } catch (error: any) {
      return handleApiError(error as any);
    }
  },

  // Update a work item
  update: async (id: string, data: Partial<Work>): Promise<Work> => {
    try {
      const response = await api.patch(`/${id}`, data);
      return response.data;
    } catch (error: any) {
      return handleApiError(error as any);
    }
  },

  // Delete a work item
  delete: async (id: string): Promise<void> => {
    try {
      await api.delete(`/${id}`);
    } catch (error: any) {
      return handleApiError(error as any);
    }
  },

  // Update work status
  updateStatus: async (id: string, status: Work['status']): Promise<Work> => {
    try {
      const response = await api.patch(`/${id}/status`, { status });
      return response.data;
    } catch (error: any) {
      return handleApiError(error as any);
    }
  },

  // Mark work as completed
  complete: async (id: string): Promise<Work> => {
    try {
      const response = await api.post(`/${id}/complete`);
      return response.data;
    } catch (error: any) {
      return handleApiError(error as any);
    }
  },
};




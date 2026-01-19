/**
 * Case management API service
 */

import { API_BASE_URL } from '@/constants/config';
import axios, { AxiosError } from 'axios';

export interface Case {
  id: string;
  title: string;
  description: string;
  status: 'open' | 'in_progress' | 'closed' | 'archived';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  clientId: string;
  lawyerId: string;
  assignedTo?: string[];
  tags?: string[];
  documents?: string[];
  content?: string;
  createdAt: string;
  updatedAt: string;
}

const api = axios.create({
  baseURL: `${API_BASE_URL}/cases`,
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
    throw new Error('Case not found');
  }
  if (error.response?.status === 500) {
    throw new Error('Server error. Please try again later.');
  }
  throw error.response?.data?.message || error.message || 'An error occurred while loading cases';
};

export const caseApi = {
  // Get all cases or filter by category
  getAll: async (category?: string): Promise<Case[]> => {
    try {
      const response = await api.get('/', {
        params: category ? { category } : {},
      });
      return response.data || [];
    } catch (error: any) {
      return handleApiError(error as any);
    }
  },

  // Get case by ID
  getById: async (id: string): Promise<Case> => {
    try {
      const response = await api.get(`/${id}`);
      return response.data;
    } catch (error: any) {
      return handleApiError(error as any);
    }
  },

  // Get cases by user ID
  getByUserId: async (userId: string): Promise<Case[]> => {
    try {
      const response = await api.get(`/user/${userId}`);
      return response.data || [];
    } catch (error: any) {
      return handleApiError(error as any);
    }
  },

  // Create a new case
  create: async (data: Omit<Case, 'id' | 'createdAt' | 'updatedAt'>): Promise<Case> => {
    try {
      const response = await api.post('/', data);
      return response.data;
    } catch (error: any) {
      return handleApiError(error as any);
    }
  },

  // Update a case
  update: async (id: string, data: Partial<Case>): Promise<Case> => {
    try {
      const response = await api.patch(`/${id}`, data);
      return response.data;
    } catch (error: any) {
      return handleApiError(error as any);
    }
  },

  // Delete a case
  delete: async (id: string): Promise<void> => {
    try {
      await api.delete(`/${id}`);
    } catch (error: any) {
      return handleApiError(error as any);
    }
  },

  // Update case status
  updateStatus: async (id: string, status: Case['status']): Promise<Case> => {
    try {
      const response = await api.patch(`/${id}/status`, { status });
      return response.data;
    } catch (error: any) {
      return handleApiError(error as any);
    }
  },

  // Assign case to users
  assign: async (id: string, userIds: string[]): Promise<Case> => {
    try {
      const response = await api.post(`/${id}/assign`, { userIds });
      return response.data;
    } catch (error: any) {
      return handleApiError(error as any);
    }
  },
};




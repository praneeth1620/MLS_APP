/**
 * Filing data API service
 */

import { API_BASE_URL } from '@/constants/config';
import axios, { AxiosError } from 'axios';

export interface Filing {
    id: string;
    employee: string;
    court: string;
    caseTitle: string;
    date: string;
    createdAt: string;
}

const api = axios.create({
    baseURL: `${API_BASE_URL}/filings`,
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 5000,
});

const handleApiError = (error: AxiosError | any): never => {
    throw error.response?.data?.message || error.message || 'An error occurred while loading filings';
};

export const filingApi = {
    getAll: async (): Promise<Filing[]> => {
        try {
            const response = await api.get('/');
            return response.data || [];
        } catch (error: any) {
            return handleApiError(error as any);
        }
    },

    update: async (id: string, data: Partial<Filing>): Promise<Filing> => {
        try {
            const response = await api.patch(`/${id}`, data);
            return response.data;
        } catch (error: any) {
            return handleApiError(error as any);
        }
    },
};

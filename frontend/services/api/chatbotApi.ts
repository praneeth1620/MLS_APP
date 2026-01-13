/**
 * Chatbot API service
 */

import axios from 'axios';
import { API_BASE_URL } from '@/constants/config';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  metadata?: Record<string, unknown>;
}

export interface ChatSession {
  id: string;
  userId: string;
  messages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
}

const api = axios.create({
  baseURL: `${API_BASE_URL}/chatbot`,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const chatbotApi = {
  // Send a message to the chatbot
  sendMessage: async (message: string, sessionId?: string): Promise<ChatMessage> => {
    const response = await api.post('/message', { message, sessionId });
    return response.data;
  },

  // Get chat session
  getSession: async (sessionId: string): Promise<ChatSession> => {
    const response = await api.get(`/session/${sessionId}`);
    return response.data;
  },

  // Get user's chat sessions
  getUserSessions: async (userId: string): Promise<ChatSession[]> => {
    const response = await api.get(`/sessions/${userId}`);
    return response.data;
  },

  // Create a new chat session
  createSession: async (userId: string): Promise<ChatSession> => {
    const response = await api.post('/session', { userId });
    return response.data;
  },

  // Delete a chat session
  deleteSession: async (sessionId: string): Promise<void> => {
    await api.delete(`/session/${sessionId}`);
  },

  // Get chat history
  getHistory: async (sessionId: string, limit = 50): Promise<ChatMessage[]> => {
    const response = await api.get(`/session/${sessionId}/history`, {
      params: { limit },
    });
    return response.data;
  },
};




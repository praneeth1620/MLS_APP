/**
 * Backend Authentication service
 * Replaces Firebase Auth
 */

import { API_BASE_URL } from '@/constants/config';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface User {
  id: string;
  employeeId: string;
  name: string;
  role: 'admin' | 'staff';
  email?: string; // Optional/legacy
  photoURL?: string;
}

const STORAGE_KEY = '@mls_user_session';

export const authService = {
  // Sign in with employeeId and password
  signIn: async (employeeId: string, password: string): Promise<User> => {
    // API_BASE_URL is now dynamically resolved for devices/emulators
    const uniq = [API_BASE_URL];

    const tryPost = async (urlBase: string) => {
      const url = `${urlBase}/auth/login`;
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);
      try {
        const resp = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ employeeId, password }),
          signal: controller.signal,
        });
        clearTimeout(timeout);

        const json = await resp.json();

        if (!resp.ok) {
          throw new Error(json.error || 'Login failed');
        }
        return json;
      } catch (err) {
        clearTimeout(timeout);
        throw err;
      }
    };

    let lastErr: any = null;
    for (const b of uniq) {
      try {
        const json = await tryPost(b);
        if (json.success && json.user) {
          const user: User = {
            id: json.user.id,
            employeeId: json.user.employeeId,
            name: json.user.name,
            role: json.user.role,
          };
          // Persist session
          await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(user));
          return user;
        }
      } catch (e: any) {
        lastErr = e;
        // try next candidate
      }
    }

    // If we reached here, none succeeded
    if (lastErr?.name === 'AbortError') {
      throw new Error('Network request timed out when contacting backend');
    }
    throw new Error(lastErr?.message || 'Failed to sign in via backend');
  },

  // Sign out
  signOut: async () => {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('Failed to clear session', error);
    }
  },

  // Get locally persisted user
  getCurrentUser: async (): Promise<User | null> => {
    try {
      const json = await AsyncStorage.getItem(STORAGE_KEY);
      return json ? JSON.parse(json) : null;
    } catch {
      return null;
    }
  }
};

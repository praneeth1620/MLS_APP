/**
 * Authentication Context Provider
 */

import { authService, User } from '@/services/firebase/auth';
import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: (employeeId: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  // Deprecated/No-op for compatibility if needed, else remove
  signUp: (email: string, password: string, displayName?: string) => Promise<any>;
  resetPassword: (email: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Initial load from storage
    const loadUser = async () => {
      try {
        const u = await authService.getCurrentUser();
        setUser(u);
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    };
    loadUser();
  }, []);

  const signIn = async (employeeId: string, password: string) => {
    try {
      const user = await authService.signIn(employeeId, password);
      setUser(user);
    } catch (error) {
      console.error('Sign in error:', error);
      throw error;
    }
  };

  const signOut = async () => {
    try {
      await authService.signOut();
      setUser(null);
    } catch (error) {
      console.error('Sign out error:', error);
      throw error;
    }
  };

  // No-op for public sign up (disabled)
  const signUp = async () => {
    throw new Error('Public registration is disabled');
  };

  // No-op for reset password (disabled)
  const resetPassword = async () => {
    throw new Error('Password reset not available');
  };

  const value: AuthContextType = {
    user,
    loading,
    signIn,
    signOut,
    signUp,
    resetPassword,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuthContext = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuthContext must be used within an AuthProvider');
  }
  return context;
};
